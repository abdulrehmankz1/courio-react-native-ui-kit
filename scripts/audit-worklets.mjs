// Fails when a worklet calls a non-worklet project function or compiled output reads a shared value in render.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src').replaceAll('\\', '/');

const HOOK_ROOTS = { useAnimatedStyle: [0], useAnimatedProps: [0], useDerivedValue: [0], useAnimatedReaction: [0, 1], useFrameCallback: [0], useAnimatedScrollHandler: [0] };
const ANIM_CALLBACKS = { withTiming: 2, withSpring: 2, withDecay: 1, withRepeat: 3 };
const GESTURE_CB = /^on(Begin|Start|Activate|Update|Change|End|Deactivate|Finalize|Touches\w+)$/;
const THREAD_HOPS = new Set(['runOnJS', 'scheduleOnRN', 'runOnUI', 'scheduleOnUI']);

const config = ts.getParsedCommandLineOfConfigFile(path.join(ROOT, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined });
const files = config.fileNames.filter((f) => f.replaceAll('\\', '/').startsWith(SRC) && !/__tests__/.test(f));
const program = ts.createProgram(files, config.options);
const checker = program.getTypeChecker();

const isFn = (n) => !!n && (ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n));
const hasDirective = (fn) => !!fn.body && ts.isBlock(fn.body) && fn.body.statements.some((s) => ts.isExpressionStatement(s) && ts.isStringLiteral(s.expression) && s.expression.text === 'worklet');
const inProject = (node) => node.getSourceFile().fileName.replaceAll('\\', '/').startsWith(SRC);
const calleeName = (e) => (ts.isIdentifier(e) ? e.text : ts.isPropertyAccessExpression(e) ? e.name.text : '');

function resolveDecl(expr) {
  let sym = checker.getSymbolAtLocation(ts.isPropertyAccessExpression(expr) ? expr.name : expr);
  if (sym && sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
  return sym?.declarations?.[0];
}

function asFunction(decl) {
  if (!decl) return undefined;
  if (isFn(decl)) return decl;
  if ((ts.isVariableDeclaration(decl) || ts.isPropertyAssignment(decl)) && isFn(decl.initializer)) return decl.initializer;
  return undefined;
}

function rootFn(arg) {
  if (!arg) return undefined;
  if (isFn(arg)) return arg;
  if (ts.isIdentifier(arg)) {
    const fn = asFunction(resolveDecl(arg));
    return fn && inProject(fn) ? fn : undefined;
  }
  return undefined;
}

function isGestureChain(expr) {
  let e = expr;
  while (ts.isCallExpression(e) || ts.isPropertyAccessExpression(e)) e = ts.isCallExpression(e) ? e.expression : e.expression;
  return ts.isIdentifier(e) && e.text === 'Gesture';
}

function collectRoots(sf) {
  const roots = [];
  const add = (fn, kind) => fn && roots.push({ fn, kind });
  const visit = (node) => {
    if (isFn(node) && hasDirective(node)) add(node, "'worklet' function");
    if (ts.isCallExpression(node)) {
      const name = calleeName(node.expression);
      for (const i of Object.hasOwn(HOOK_ROOTS, name) ? HOOK_ROOTS[name] : []) {
        const arg = node.arguments[i];
        if (name === 'useAnimatedScrollHandler' && arg && ts.isObjectLiteralExpression(arg)) arg.properties.forEach((p) => ts.isPropertyAssignment(p) ? add(rootFn(p.initializer), name) : isFn(p) && add(p, name));
        else add(rootFn(arg), name);
      }
      if (Object.hasOwn(ANIM_CALLBACKS, name)) add(rootFn(node.arguments[ANIM_CALLBACKS[name]]), `${name} callback`);
      if (/^use\w*Gesture$/.test(name) && node.arguments[0] && ts.isObjectLiteralExpression(node.arguments[0])) {
        const obj = node.arguments[0];
        const onJs = obj.properties.some((p) => ts.isPropertyAssignment(p) && p.name.getText() === 'runOnJS' && p.initializer.kind === ts.SyntaxKind.TrueKeyword);
        if (!onJs) obj.properties.forEach((p) => {
          const key = p.name?.getText() ?? '';
          if (!GESTURE_CB.test(key)) return;
          add(ts.isPropertyAssignment(p) ? rootFn(p.initializer) : isFn(p) ? p : undefined, `${name}.${key}`);
        });
      }
      if (ts.isPropertyAccessExpression(node.expression) && GESTURE_CB.test(node.expression.name.text) && isGestureChain(node.expression.expression)) add(rootFn(node.arguments[0]), `Gesture.${node.expression.name.text}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return roots;
}

function check({ fn, kind }) {
  const issues = [];
  const within = (n) => n.pos >= fn.pos && n.end <= fn.end && n.getSourceFile() === fn.getSourceFile();
  const visit = (node) => {
    if (ts.isCallExpression(node) && !THREAD_HOPS.has(calleeName(node.expression))) {
      const decl = resolveDecl(node.expression);
      if (decl && inProject(decl) && !within(decl)) {
        const target = asFunction(decl);
        if (!target || !hasDirective(target)) {
          const sf = node.getSourceFile();
          const { line } = sf.getLineAndCharacterOfPosition(node.getStart());
          issues.push({ file: path.relative(ROOT, sf.fileName).replaceAll('\\', '/'), line: line + 1, kind, call: `${node.expression.getText()}()`, reason: target ? 'function has no worklet directive' : 'not a worklet (JS value, setter or callback)' });
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  if (fn.body) visit(fn.body);
  // Default params make the worklets plugin capture outer names and types that don't exist at runtime (ReferenceError).
  const defaults = (node) => {
    if ((ts.isParameter(node) || ts.isBindingElement(node)) && node.initializer) {
      const sf = node.getSourceFile();
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart());
      issues.push({ file: path.relative(ROOT, sf.fileName).replaceAll('\\', '/'), line: line + 1, kind, call: node.name.getText(), reason: 'default param in a worklet; make it optional and resolve it in the body' });
    }
    ts.forEachChild(node, defaults);
  };
  fn.parameters.forEach(defaults);
  return issues;
}

const seen = new Set();
const report = program
  .getSourceFiles()
  .filter((sf) => files.includes(sf.fileName) || files.map((f) => f.replaceAll('\\', '/')).includes(sf.fileName))
  .flatMap((sf) => collectRoots(sf).flatMap(check))
  .filter((r) => {
    const key = `${r.file}:${r.line}:${r.call}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

// React Compiler turns `sv.value` inside a memoized closure into a cache dependency read during render; flag shared values it does that to.
const require = createRequire(import.meta.url);
const babel = require('@babel/core');
const BABEL_PRESET = path.join(ROOT, 'node_modules/expo/internal/babel-preset.js');
const VALUE_DEP = /\$\[\d+\]\s*(?:!==|=)\s*([A-Za-z_$][\w$]*(?:\.[\w$]+)*?)\.value\b/g;
const isSharedValueType = (expr) => !!checker.getTypeAtLocation(expr).getProperty('modify') && !!checker.getTypeAtLocation(expr).getProperty('addListener');

const compilerReads = program
  .getSourceFiles()
  .filter((sf) => files.map((f) => f.replaceAll('\\', '/')).includes(sf.fileName.replaceAll('\\', '/')))
  .flatMap((sf) => {
    const code = babel.transformSync(sf.text, { filename: sf.fileName, root: ROOT, babelrc: true, configFile: true, presets: [BABEL_PRESET], caller: { name: 'metro', bundler: 'metro', platform: 'android', supportsReactCompiler: true, isDev: true } })?.code ?? '';
    const deps = new Set([...code.matchAll(VALUE_DEP)].map((m) => m[1]));
    if (!deps.size) return [];
    const hits = [];
    const visit = (node) => {
      if (ts.isPropertyAccessExpression(node) && node.name.text === 'value' && deps.has(node.expression.getText()) && isSharedValueType(node.expression)) {
        const { line } = sf.getLineAndCharacterOfPosition(node.getStart());
        hits.push({ file: path.relative(ROOT, sf.fileName).replaceAll('\\', '/'), line: line + 1, call: node.getText(), reason: 'React Compiler reads it during render as a memo dependency; use .get()/.set() in closures' });
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
    return hits;
  });

if (process.argv.includes('--json')) console.log(JSON.stringify({ report, compilerReads }, null, 2));
else {
  console.log(`Non-worklet calls inside worklets: ${report.length}`);
  for (const r of report) console.log(`${r.file}:${r.line}  ${r.call}  [${r.kind}] ${r.reason}`);
  console.log(`Shared values read during render by React Compiler: ${compilerReads.length}`);
  for (const r of compilerReads) console.log(`${r.file}:${r.line}  ${r.call}  ${r.reason}`);
}
if (report.length || compilerReads.length) process.exit(1);

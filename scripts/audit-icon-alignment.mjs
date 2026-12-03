// Flags hand-rolled icon + text rows that should use IconLabel; silence one with `audit-icons-ignore`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const json = args.includes('--json');
const strict = args.includes('--strict');
const targets = args.filter((a) => !a.startsWith('--'));

const CONTAINERS = new Set(['View', 'Animated.View', 'Pressable', 'PressableScale', 'Row', 'TouchableOpacity', 'TouchableHighlight', 'Link', 'Card']);
const TEXTS = new Set(['Text', 'Animated.Text']);
const SKIP_FILES = [/__tests__/, /design-system[\\/]components[\\/]IconLabel\.tsx$/];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  if (fs.statSync(dir).isFile()) return dir.endsWith('.tsx') ? [dir] : [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(p);
    return e.name.endsWith('.tsx') ? [p] : [];
  });
}

const tagName = (node) => (ts.isJsxElement(node) ? node.openingElement.tagName : node.tagName).getText();
const attrs = (node) => (ts.isJsxElement(node) ? node.openingElement.attributes : node.attributes).properties;

function attrText(node, name) {
  const a = attrs(node).find((p) => ts.isJsxAttribute(p) && p.name.getText() === name);
  return a?.initializer ? a.initializer.getText() : undefined;
}

function jsxChildren(node) {
  if (!ts.isJsxElement(node) && !ts.isJsxFragment(node)) return [];
  const out = [];
  const visit = (n) => {
    if (!n) return;
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) out.push(n);
    else if (ts.isJsxFragment(n)) n.children.forEach(visit);
    else if (ts.isJsxExpression(n)) visit(n.expression);
    else if (ts.isParenthesizedExpression(n)) visit(n.expression);
    else if (ts.isConditionalExpression(n)) [n.whenTrue, n.whenFalse].forEach(visit);
    else if (ts.isBinaryExpression(n)) visit(n.right);
  };
  node.children.forEach(visit);
  return out;
}

function auditFile(file) {
  const source = fs.readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const lucide = new Set();
  sf.statements.forEach((s) => {
    if (ts.isImportDeclaration(s) && s.moduleSpecifier.getText().includes('lucide-react-native')) {
      s.importClause?.namedBindings?.elements?.forEach((el) => lucide.add(el.name.getText()));
    }
  });
  const isIcon = (n) => {
    const t = tagName(n);
    return t === 'Icon' || lucide.has(t);
  };
  const isText = (n) => TEXTS.has(tagName(n));
  const lines = source.split('\n');
  const findings = [];

  const visit = (node) => {
    if ((ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) && CONTAINERS.has(tagName(node))) {
      const tag = tagName(node);
      const style = `${attrText(node, 'style') ?? ''} ${attrText(node, 'contentStyle') ?? ''}`;
      const isRow = tag === 'Row' || /flexDirection:\s*['"]row['"]/.test(style);
      if (isRow) {
        const kids = jsxChildren(node);
        const icons = kids.filter(isIcon);
        const holdsText = (k) => isText(k) || tagName(k) === 'IconLabel' || (CONTAINERS.has(tagName(k)) && jsxChildren(k).some((g) => isText(g) || (CONTAINERS.has(tagName(g)) && jsxChildren(g).some(isText))));
        const isBlock = (k) => CONTAINERS.has(tagName(k)) && jsxChildren(k).filter(holdsText).length >= 2;
        const texts = kids.filter((k) => isText(k) || (CONTAINERS.has(tagName(k)) && jsxChildren(k).some(isText)));
        const centredRow = tag === 'Row' ? !/align=/.test(node.getText().split('>')[0]) || /align=["']center/.test(node.getText()) : /alignItems:\s*['"]center['"]/.test(style);
        const mediaBesideBlock = centredRow && !kids.some(isText) && texts.some(isBlock);
        if (icons.length && texts.length && !mediaBesideBlock) {
          const { line } = sf.getLineAndCharacterOfPosition(node.getStart());
          if (!/audit-icons-ignore/.test(lines[line - 1] ?? '')) {
            findings.push({
              file: path.relative(ROOT, file).split(path.sep).join('/'),
              line: line + 1,
              issue: centredRow ? 'hand-rolled icon + text row (use IconLabel)' : 'hand-rolled icon + text row without alignItems center (use IconLabel)',
              snippet: lines[line].trim().slice(0, 120),
            });
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return findings;
}

function area(file) {
  const parts = file.split('/');
  if (parts[1] === 'features' || parts[1] === 'components') return parts.length > 3 ? `${parts[1]}/${parts[2]}` : parts[1];
  return parts[1] ?? parts[0];
}

const files = (targets.length ? targets.map((t) => path.resolve(ROOT, t)) : [path.join(ROOT, 'src')]).flatMap(walk).filter((f) => !SKIP_FILES.some((r) => r.test(f)));
const findings = files.flatMap(auditFile);
const byArea = findings.reduce((acc, f) => ((acc[area(f.file)] ??= []).push(f), acc), {});

if (json) {
  console.log(JSON.stringify({ scanned: files.length, total: findings.length, byArea }, null, 2));
} else {
  for (const [name, list] of Object.entries(byArea).sort()) {
    console.log(`\n${name} (${list.length})`);
    list.forEach((f) => console.log(`  ${f.file}:${f.line}  ${f.issue}\n      ${f.snippet}`));
  }
  console.log(`\n${findings.length} finding(s) in ${Object.keys(byArea).length} area(s); ${files.length} files scanned.`);
}
process.exitCode = strict && findings.length ? 1 : 0;

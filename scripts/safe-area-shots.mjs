// Screenshots key web screens with simulated device safe areas drawn on top; options are listed in README.md#scripts.
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { slug } from './routes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i > -1 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback;
};

const PORT = 8092;
const DEFAULT_ROUTES = ['/home', '/track/ord_48213', '/send', '/wallet/topup', '/login', '/chat/ord_48213', '/rider', '/home/map'];
const PROFILES = {
  'island-402': { viewport: { width: 402, height: 874 }, insets: { top: 62, bottom: 34, left: 0, right: 0 }, chrome: 'island' },
  'island-440': { viewport: { width: 440, height: 956 }, insets: { top: 62, bottom: 34, left: 0, right: 0 }, chrome: 'island' },
  'se-375': { viewport: { width: 375, height: 667 }, insets: { top: 20, bottom: 0, left: 0, right: 0 }, chrome: 'statusbar' },
  'punch-hole': { viewport: { width: 412, height: 915 }, insets: { top: 32, bottom: 24, left: 0, right: 0 }, chrome: 'punch' },
  'android-3btn': { viewport: { width: 412, height: 915 }, insets: { top: 24, bottom: 48, left: 0, right: 0 }, chrome: 'threeButton' },
};

const routes = option('routes', DEFAULT_ROUTES.join(',')).split(',').map((r) => r.trim()).filter(Boolean);
const profiles = option('profiles', 'island-402,island-440,android-3btn').split(',').map((p) => p.trim()).filter((p) => PROFILES[p]);
const out = path.resolve(ROOT, option('out', path.join('artifacts', 'safe-area')));
const dist = option('dist', undefined);
const wait = Number(option('wait', '2200'));

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

function serveDist(dir) {
  const root = path.resolve(ROOT, dir);
  if (!fs.existsSync(path.join(root, 'index.html'))) throw new Error(`${root} has no index.html. Run \`npx expo export -p web\` first.`);
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://local').pathname);
    let file = path.join(root, pathname);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function startDevServer() {
  const child = spawn('npx', ['expo', 'start', '--web', '--port', String(PORT)], { cwd: ROOT, shell: true, env: { ...process.env, CI: '1', BROWSER: 'none' }, stdio: 'ignore' });
  const base = `http://localhost:${PORT}`;
  for (let i = 0; i < 180; i++) {
    const ok = await fetch(`${base}/home`).then((r) => r.ok).catch(() => false);
    if (ok) return { child, base };
    await new Promise((r) => setTimeout(r, 1000));
  }
  stopDevServer(child);
  throw new Error(`Expo web did not start on port ${PORT}`);
}

function stopDevServer(child) {
  if (!child?.pid) return;
  if (process.platform === 'win32') execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' });
  else child.kill('SIGTERM');
}

// Feeds the simulated insets to react-native-safe-area-context's web provider, which reads env() through getComputedStyle.
function insetScript(insets) {
  const original = window.getComputedStyle;
  window.getComputedStyle = function patched(el, pseudo) {
    const style = original.call(window, el, pseudo);
    if (!el?.style || !String(el.style.paddingTop).includes('safe-area-inset')) return style;
    const values = { paddingTop: `${insets.top}px`, paddingBottom: `${insets.bottom}px`, paddingLeft: `${insets.left}px`, paddingRight: `${insets.right}px` };
    return new Proxy(style, { get: (target, key) => (key in values ? values[key] : typeof target[key] === 'function' ? target[key].bind(target) : target[key]) });
  };
}

// Draws the hardware the insets stand for, plus dashed guides at the inset edges.
function chromeScript({ insets, chrome }) {
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647';
  const add = (css) => {
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;${css}`;
    layer.appendChild(el);
  };
  add(`left:0;right:0;top:${insets.top}px;border-top:1px dashed rgba(255,0,80,.7)`);
  add(`left:0;right:0;bottom:${insets.bottom}px;border-bottom:1px dashed rgba(255,0,80,.7)`);
  if (chrome === 'island') {
    add('left:50%;top:11px;width:126px;height:37px;margin-left:-63px;border-radius:20px;background:#000');
    add('left:50%;bottom:8px;width:134px;height:5px;margin-left:-67px;border-radius:3px;background:rgba(0,0,0,.85)');
  }
  if (chrome === 'punch') {
    add('left:50%;top:10px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#000');
    add('left:50%;bottom:10px;width:108px;height:4px;margin-left:-54px;border-radius:2px;background:rgba(0,0,0,.8)');
  }
  if (chrome === 'threeButton') {
    add(`left:0;right:0;bottom:0;height:${insets.bottom}px;background:rgba(0,0,0,.35)`);
    ['30%', '50%', '70%'].forEach((x) => add(`left:${x};bottom:${insets.bottom / 2 - 7}px;width:14px;height:14px;margin-left:-7px;border:2px solid #fff;border-radius:3px`));
  }
  if (chrome !== 'island') add(`left:0;right:0;top:0;height:${insets.top}px;background:rgba(0,0,0,.18)`);
  document.body.appendChild(layer);
}

async function main() {
  const { chromium } = await import('playwright');
  const server = dist ? await serveDist(dist) : null;
  const dev = server ? null : await startDevServer();
  const base = server ? `http://127.0.0.1:${server.address().port}` : dev.base;
  const results = [];
  let browser;
  try {
    browser = await chromium.launch();
    for (const name of profiles) {
      const profile = PROFILES[name];
      const context = await browser.newContext({ viewport: profile.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'light' });
      await context.addInitScript(insetScript, profile.insets);
      for (const url of routes) {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 300)));
        await page.goto(base + url, { waitUntil: 'networkidle', timeout: 60_000 }).catch((e) => errors.push(`navigation: ${e.message.split('\n')[0]}`));
        await page.waitForTimeout(wait);
        await page.evaluate(chromeScript, profile).catch(() => undefined);
        const file = path.join(out, name, `${slug(url)}.png`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        await page.screenshot({ path: file });
        await page.close();
        results.push({ profile: name, url, errors, screenshot: path.relative(ROOT, file) });
        console.log(`${errors.length ? 'FAIL' : 'ok  '} ${name.padEnd(12)} ${url}`);
      }
      await context.close();
    }
  } finally {
    await browser?.close();
    server?.close();
    stopDevServer(dev?.child);
  }
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({ createdAt: new Date().toISOString(), base: dist ? `dist:${dist}` : base, profiles: Object.fromEntries(profiles.map((p) => [p, PROFILES[p]])), results }, null, 2));
  console.log(`${results.length} captures → ${path.relative(ROOT, out)}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(2);
});

// Captures pressed, hover and focus states of key web screens and checks overlays follow each shape; options are listed in README.md#scripts.
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i > -1 && args[i + 1] ? args[i + 1] : fallback;
};
const port = Number(option('port', '8094'));
if (port === 8081) throw new Error('Port 8081 is reserved for the phone Metro server.');
// Git Bash rewrites /route arguments to Windows paths; strip that prefix back off.
const routes = option('routes', '/showcase,/home,/profile,/settings,/wallet,/orders,/send,/login,/help,/wallet/topup').split(',').map((r) => r.replace(/^[A-Za-z]:\/.*?\/Git(?=\/)/, ''));
const max = Number(option('max', '14'));
const scheme = option('scheme', 'light');
const OUT = path.join(ROOT, 'artifacts', 'pressed', scheme);
const SELECTOR = '[role="button"],[role="tab"],[role="link"],[role="radio"],[role="checkbox"],[role="switch"]';

async function waitFor(url, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startServer() {
  const child = spawn(`npx expo start --web --port ${port}`, { cwd: ROOT, shell: true, env: { ...process.env, CI: '1', BROWSER: 'none' }, stdio: 'ignore' });
  return child;
}

function stopServer(child) {
  if (!child?.pid) return;
  try {
    if (process.platform === 'win32') execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' });
    else process.kill(-child.pid, 'SIGTERM');
  } catch {}
}

const slug = (s) => s.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'root';

// Reads the element's and its overlay's corner radii in the page; the overlay sits inside the border box.
function measure(el) {
  const cs = getComputedStyle(el);
  const corners = (s) => [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map((v) => parseFloat(v) || 0);
  const box = el.getBoundingClientRect();
  const clamp = (r) => Math.min(r, box.width / 2, box.height / 2);
  const overlay = [...el.children].find((c) => (c.getAttribute('data-testid') ?? '').endsWith('overlay'));
  if (!overlay) return { overlay: false };
  const os = getComputedStyle(overlay);
  const inset = parseFloat(cs.borderTopWidth) || 0;
  const ob = overlay.getBoundingClientRect();
  return {
    overlay: true,
    opacity: Number(os.opacity),
    element: corners(cs).map(clamp).map((r) => Math.max(0, r - inset)),
    overlayRadii: corners(os).map((r) => Math.min(r, ob.width / 2, ob.height / 2)),
    escapes: ob.left < box.left - 0.5 || ob.top < box.top - 0.5 || ob.right > box.right + 0.5 || ob.bottom > box.bottom + 0.5,
  };
}

async function captureRoute(browser, base, route) {
  const context = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, colorScheme: scheme });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 300)));
  await page.goto(base + route, { waitUntil: 'networkidle', timeout: 120_000 });
  await page.waitForTimeout(2000);
  const dir = path.join(OUT, slug(route));
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const handles = await page.$$(SELECTOR);
  const results = [];
  for (const [i, el] of handles.slice(0, max * 3).entries()) {
    if (results.length >= max) break;
    const visible = await el.isVisible().catch(() => false);
    if (!visible) continue;
    await el.scrollIntoViewIfNeeded().catch(() => {});
    const box = await el.boundingBox();
    if (!box || box.width < 8 || box.height < 8) continue;
    const label = ((await el.getAttribute('aria-label')) ?? (await el.innerText().catch(() => '')) ?? `el-${i}`).slice(0, 40);
    const name = `${String(results.length).padStart(2, '0')}-${slug(label)}`;
    const pad = 12;
    const clip = { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: box.width + pad * 2, height: box.height + pad * 2 };
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(dir, `${name}.hover.png`), clip });
    await page.mouse.down();
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(dir, `${name}.pressed.png`), clip });
    const pressed = await el.evaluate(measure);
    // Leave the element before releasing so the press cancels instead of navigating.
    await page.mouse.move(2, 2, { steps: 4 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    // Reach the element with the keyboard (Tab then Shift+Tab) so it gets a real focus-visible ring.
    await el.focus().catch(() => {});
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(dir, `${name}.focus.png`), clip });
    const focus = await el.evaluate((n) => {
      const s = getComputedStyle(n);
      return { focused: document.activeElement === n, ring: s.outlineStyle === 'solid' ? `${s.outlineWidth} ${s.outlineColor}` : 'none' };
    });
    await el.evaluate((n) => n.blur());
    const ok = !pressed.overlay || (!pressed.escapes && pressed.element.every((r, k) => Math.abs(r - pressed.overlayRadii[k]) <= 1));
    results.push({ name, label, ok, ...pressed, focus });
    if (page.url() !== base + route) await page.goto(base + route, { waitUntil: 'networkidle' });
  }
  await context.close();
  return { route, errors, results };
}

async function main() {
  const external = option('base', undefined);
  const base = (external ?? `http://localhost:${port}`).replace(/\/$/, '');
  if (!external && (await fetch(base).then(() => true).catch(() => false))) throw new Error(`Port ${port} is already in use; pass --port <free port> or --base <running app>.`);
  const server = external ? null : startServer();
  try {
    await waitFor(base, 240_000);
    const { chromium } = await import('playwright');
    const browser = await chromium.launch();
    const summary = [];
    for (const route of routes) {
      const r = await captureRoute(browser, base, route).catch((e) => ({ route, errors: [String(e.message)], results: [] }));
      const bad = r.results.filter((x) => !x.ok);
      console.log(`${bad.length ? 'FAIL' : 'ok  '} ${route}  ${r.results.length} pressables, ${r.results.filter((x) => x.overlay).length} with overlay${bad.length ? `, mismatched: ${bad.map((b) => b.name).join(', ')}` : ''}${r.errors.length ? `, errors: ${r.errors.length}` : ''}`);
      summary.push(r);
    }
    await browser.close();
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
    process.exitCode = summary.some((r) => r.results.some((x) => !x.ok)) ? 1 : 0;
  } finally {
    stopServer(server);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(2);
});

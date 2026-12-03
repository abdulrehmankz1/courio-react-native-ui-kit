// Screenshots the web build at phone viewports in light and dark and records console errors; options are listed in README.md#scripts.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveRouteArgs, slug } from './routes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i > -1 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback;
};

const routes = resolveRouteArgs(args);
if (!routes?.length) {
  console.error('Pass --all or --routes /a,/b. See the header of scripts/web-shots.mjs for options.');
  process.exit(2);
}

const config = {
  base: option('base', 'http://localhost:8081').replace(/\/$/, ''),
  dist: option('dist', undefined),
  schemes: option('schemes', 'light,dark').split(',').map((s) => s.trim()).filter((s) => s === 'light' || s === 'dark'),
  viewports: option('viewports', '402x874,440x956')
    .split(',')
    .map((v) => v.trim().split('x').map(Number))
    .filter(([w, h]) => w > 0 && h > 0)
    .map(([width, height]) => ({ width, height })),
  out: path.resolve(ROOT, option('out', path.join('artifacts', 'web-shots', new Date().toISOString().replace(/[:.]/g, '-')))),
  wait: Number(option('wait', '1800')),
  reducedMotion: flag('reduced-motion') ? 'reduce' : 'no-preference',
  concurrency: Math.max(1, Number(option('concurrency', '3'))),
  dryRun: flag('dry-run'),
};

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

function serveDist(dir) {
  const root = path.resolve(ROOT, dir);
  if (!fs.existsSync(path.join(root, 'index.html'))) throw new Error(`${root} has no index.html. Run \`npx expo export -p web\` first.`);
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://local').pathname);
    let file = path.join(root, pathname);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      const html = `${file.replace(/[\\/]$/, '')}.html`;
      file = fs.existsSync(html) ? html : path.join(root, 'index.html');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function shoot(browser, base, job) {
  const { url, scheme, viewport } = job;
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: scheme, reducedMotion: config.reducedMotion });
  const page = await context.newPage();
  const errors = [];
  const warnings = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 400));
    else if (m.type() === 'warning') warnings.push(m.text().slice(0, 400));
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${String(e.message).slice(0, 400)}`));
  let status = 0;
  try {
    const response = await page.goto(base + url, { waitUntil: 'networkidle', timeout: 60_000 });
    status = response?.status() ?? 0;
    await page.waitForTimeout(config.wait);
  } catch (e) {
    errors.push(`navigation: ${String(e.message).slice(0, 300)}`);
  }
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth).catch(() => 0);
  const file = path.join(config.out, `${viewport.width}x${viewport.height}`, scheme, `${slug(url)}.png`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file }).catch((e) => errors.push(`screenshot: ${e.message}`));
  await context.close();
  return { url, scheme, viewport: `${viewport.width}x${viewport.height}`, status, overflowX, errors, warnings, screenshot: path.relative(ROOT, file) };
}

async function main() {
  const jobs = config.schemes.flatMap((scheme) => config.viewports.flatMap((viewport) => routes.map((url) => ({ url, scheme, viewport }))));
  console.log(`${routes.length} routes × ${config.viewports.length} viewports × ${config.schemes.join('/')} = ${jobs.length} captures → ${path.relative(ROOT, config.out)}`);
  if (config.dryRun) {
    jobs.forEach((j) => console.log(`  [dry-run] ${j.viewport.width}x${j.viewport.height} ${j.scheme} ${config.dist ? `dist:${config.dist}` : config.base}${j.url}`));
    return;
  }
  const { chromium } = await import('playwright');
  const server = config.dist ? await serveDist(config.dist) : null;
  const base = server ? `http://127.0.0.1:${server.address().port}` : config.base;
  let browser;
  try {
    browser = await chromium.launch();
  } catch (e) {
    server?.close();
    throw new Error(`Chromium failed to launch (${e.message.split('\n')[0]}). Run: npx playwright install chromium`);
  }
  const results = [];
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: config.concurrency }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        const r = await shoot(browser, base, job);
        results.push(r);
        const state = r.errors.length ? 'FAIL' : r.overflowX > 0 ? 'OVER' : r.warnings.length ? 'WARN' : 'ok';
        console.log(`${state.padEnd(4)} ${r.viewport} ${r.scheme.padEnd(5)} ${r.url}${r.errors.length ? `  errors: ${r.errors.length}` : ''}${r.overflowX > 0 ? `  overflow-x: ${r.overflowX}px` : ''}`);
      }
    }),
  );
  await browser.close();
  server?.close();
  results.sort((a, b) => `${a.viewport}${a.scheme}${a.url}`.localeCompare(`${b.viewport}${b.scheme}${b.url}`));
  const failed = results.filter((r) => r.errors.length);
  const summary = {
    createdAt: new Date().toISOString(),
    base: config.dist ? `dist:${config.dist}` : config.base,
    totals: { captures: results.length, failed: failed.length, overflow: results.filter((r) => r.overflowX > 0).length, withWarnings: results.filter((r) => r.warnings.length).length },
    results,
  };
  fs.mkdirSync(config.out, { recursive: true });
  fs.writeFileSync(path.join(config.out, 'summary.json'), JSON.stringify(summary, null, 2));
  console.log(`\n${summary.totals.captures} captures, ${summary.totals.failed} failed, ${summary.totals.overflow} with horizontal overflow → ${path.relative(ROOT, path.join(config.out, 'summary.json'))}`);
  process.exitCode = failed.length ? 1 : 0;
}

main().catch((error) => {
  console.error(error.message);
  process.exit(2);
});

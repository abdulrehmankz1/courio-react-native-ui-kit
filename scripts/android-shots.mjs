// Captures Expo Go screenshots (light + dark) and logcat errors per route on an Android device; options are listed in README.md#scripts.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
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
  console.error('Pass --all or --routes /a,/b. See the header of scripts/android-shots.mjs for options.');
  process.exit(2);
}

const config = {
  host: option('host', '10.0.2.2'),
  port: Number(option('port', '8081')),
  schemes: option('schemes', 'light,dark').split(',').map((s) => s.trim()).filter((s) => s === 'light' || s === 'dark'),
  out: path.resolve(ROOT, option('out', path.join('artifacts', 'android-shots', new Date().toISOString().replace(/[:.]/g, '-')))),
  wait: Number(option('wait', '3500')),
  firstWait: Number(option('first-wait', '25000')),
  avd: option('avd', 'Pixel_10_Pro_XL'),
  serial: option('serial', undefined),
  boot: !flag('no-boot'),
  uiCheck: !flag('no-ui-check'),
  dryRun: flag('dry-run'),
};

const EXPO_GO = 'host.exp.exponent';
const ERROR_OVERLAY = /Render Error|Uncaught Error|Something went wrong|Unable to resolve module|There was a problem loading|ReferenceError|TypeError|Invariant Violation/i;

function sdkTool(...segments) {
  const roots = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk')].filter(Boolean);
  const exe = os.platform() === 'win32' ? '.exe' : '';
  for (const root of roots) {
    const candidate = path.join(root, ...segments) + exe;
    if (fs.existsSync(candidate)) return candidate;
  }
  return segments[segments.length - 1];
}

const ADB = sdkTool('platform-tools', 'adb');
const EMULATOR = sdkTool('emulator', 'emulator');

function adb(argv, { binary = false, allowFail = false } = {}) {
  const full = config.serial ? ['-s', config.serial, ...argv] : argv;
  if (config.dryRun) {
    console.log(`  [dry-run] adb ${full.join(' ')}`);
    return binary ? Buffer.alloc(0) : '';
  }
  const res = spawnSync(ADB, full, { encoding: binary ? 'buffer' : 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (res.error) throw new Error(`adb not runnable (${ADB}): ${res.error.message}`);
  if (res.status !== 0 && !allowFail) throw new Error(`adb ${argv.join(' ')} failed: ${String(res.stderr).trim()}`);
  return res.stdout;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, config.dryRun ? 0 : ms));

function attachedDevices() {
  return String(adb(['devices'], { allowFail: true }))
    .split('\n')
    .slice(1)
    .map((line) => line.trim().split(/\s+/))
    .filter(([id, state]) => id && state === 'device')
    .map(([id]) => id);
}

async function ensureDevice() {
  if (config.dryRun) return console.log(`[dry-run] would use ${config.serial ?? 'the first attached device'} or boot AVD ${config.avd}`);
  if (attachedDevices().length) return;
  if (!config.boot) throw new Error('No Android device attached and --no-boot was given.');
  console.log(`Booting AVD ${config.avd} …`);
  spawn(EMULATOR, ['-avd', config.avd, '-no-snapshot-save'], { detached: true, stdio: 'ignore' }).unref();
  adb(['wait-for-device']);
  const deadline = Date.now() + 240_000;
  while (Date.now() < deadline) {
    if (String(adb(['shell', 'getprop', 'sys.boot_completed'], { allowFail: true })).trim() === '1') return sleep(3000);
    await sleep(2000);
  }
  throw new Error(`AVD ${config.avd} did not finish booting within 4 minutes.`);
}

function ensureExpoGo() {
  if (config.dryRun) return;
  const listed = String(adb(['shell', 'pm', 'list', 'packages', EXPO_GO], { allowFail: true }));
  if (!listed.includes(EXPO_GO)) {
    throw new Error('Expo Go is not installed. Run `npx expo start --android` once (it installs the matching Expo Go), then retry.');
  }
}

function parseLogcat(text) {
  const errors = [];
  const warnings = [];
  for (const line of String(text).split('\n')) {
    const m = /^([VDIWEF])\/ReactNativeJS\(\s*\d+\):\s?(.*)$/.exec(line.trim());
    if (!m) continue;
    if (m[1] === 'E' || m[1] === 'F') errors.push(m[2]);
    else if (m[1] === 'W') warnings.push(m[2]);
  }
  return { errors, warnings };
}

function overlayText() {
  if (!config.uiCheck || config.dryRun) return null;
  adb(['shell', 'uiautomator', 'dump', '/sdcard/courio-ui.xml'], { allowFail: true });
  const xml = String(adb(['exec-out', 'cat', '/sdcard/courio-ui.xml'], { allowFail: true }));
  const texts = [...xml.matchAll(/text="([^"]+)"/g)].map((m) => m[1]);
  return texts.find((t) => ERROR_OVERLAY.test(t)) ?? null;
}

async function capture(url, scheme, first) {
  const deepLink = `exp://${config.host}:${config.port}/--${url}`;
  adb(['logcat', '-c'], { allowFail: true });
  adb(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', `'${deepLink}'`, EXPO_GO]);
  await sleep(first ? config.firstWait : config.wait);
  const dir = path.join(config.out, scheme);
  const file = path.join(dir, `${slug(url)}.png`);
  const png = adb(['exec-out', 'screencap', '-p'], { binary: true });
  if (!config.dryRun) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, png);
  }
  const log = parseLogcat(adb(['logcat', '-d', '-v', 'brief', 'ReactNativeJS:V', '*:S'], { allowFail: true }));
  const overlay = overlayText();
  return { url, scheme, deepLink, screenshot: path.relative(ROOT, file), ...log, overlay };
}

async function main() {
  console.log(`${routes.length} routes × ${config.schemes.join('/')} → ${path.relative(ROOT, config.out)}`);
  await ensureDevice();
  ensureExpoGo();
  const previousNight = /yes/.test(String(adb(['shell', 'cmd', 'uimode', 'night'], { allowFail: true }))) ? 'yes' : 'no';
  const results = [];
  let first = true;
  for (const scheme of config.schemes) {
    adb(['shell', 'cmd', 'uimode', 'night', scheme === 'dark' ? 'yes' : 'no']);
    await sleep(800);
    for (const url of routes) {
      const r = await capture(url, scheme, first);
      first = false;
      results.push(r);
      const status = r.errors.length || r.overlay ? 'FAIL' : r.warnings.length ? 'WARN' : 'ok';
      console.log(`${status.padEnd(4)} ${scheme.padEnd(5)} ${url}${r.overlay ? `  overlay: ${r.overlay}` : ''}${r.errors.length ? `  errors: ${r.errors.length}` : ''}`);
    }
  }
  adb(['shell', 'cmd', 'uimode', 'night', previousNight], { allowFail: true });
  const failed = results.filter((r) => r.errors.length || r.overlay);
  const summary = {
    createdAt: new Date().toISOString(),
    device: config.serial ?? (config.dryRun ? 'dry-run' : attachedDevices()[0]),
    metro: `${config.host}:${config.port}`,
    totals: { captures: results.length, failed: failed.length, withWarnings: results.filter((r) => r.warnings.length).length },
    results,
  };
  if (!config.dryRun) {
    fs.mkdirSync(config.out, { recursive: true });
    fs.writeFileSync(path.join(config.out, 'summary.json'), JSON.stringify(summary, null, 2));
  }
  console.log(`\n${summary.totals.captures} captures, ${summary.totals.failed} failed, ${summary.totals.withWarnings} with warnings${config.dryRun ? ' (dry run)' : ` → ${path.relative(ROOT, path.join(config.out, 'summary.json'))}`}`);
  process.exitCode = failed.length ? 1 : 0;
}

main().catch((error) => {
  console.error(error.message);
  process.exit(2);
});

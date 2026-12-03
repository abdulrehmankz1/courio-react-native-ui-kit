// Writes .expo/types/router.d.ts from the route files on disk, so `npm run typecheck` does not depend on a running Metro.
// Usage: node scripts/typed-routes.mjs [--check]  (--check fails when the file on disk is missing or stale)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appRoot = path.join(root, 'src', 'app');
const out = path.join(root, '.expo', 'types', 'router.d.ts');
const require = createRequire(path.join(root, 'package.json'));

// The generator ships inside the Expo CLI that `expo start` uses, so it always matches the installed SDK.
const cliRequire = createRequire(require.resolve('@expo/cli/package.json', { paths: [path.dirname(require.resolve('expo/package.json'))] }));
const { getTypedRoutesDeclarationFile } = cliRequire('@expo/router-server/build/typed-routes/generate');
const { requireContext } = require('expo-router/internal/testing');
const { EXPO_ROUTER_CTX_IGNORE } = require('expo-router/_ctx-shared');

// Context keys always use "/" here; Metro's watcher can add Windows keys ("./legal\index.tsx") that keep "/index" in the type.
const ctx = requireContext(appRoot, true, EXPO_ROUTER_CTX_IGNORE);
const file = getTypedRoutesDeclarationFile(ctx);
if (!file) throw new Error('No routes found under src/app');

const current = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
if (process.argv.includes('--check')) {
  if (current !== file) {
    console.error('typed-routes: .expo/types/router.d.ts is stale. Run `node scripts/typed-routes.mjs`.');
    process.exit(1);
  }
  console.log('typed-routes: up to date');
} else if (current !== file) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, file);
  console.log('typed-routes: wrote .expo/types/router.d.ts');
} else {
  console.log('typed-routes: up to date');
}

// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*', 'coverage/*', 'artifacts/*', 'web-build/*'],
  },
  {
    files: ['scripts/**/*.{js,mjs,cjs}', 'tests/**/*.{js,mjs,cjs}', '*.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@/components/*'], message: "Import composites from the '@/components' barrel." }] },
      ],
    },
  },
  {
    files: ['jest.setup.ts', '**/__tests__/**/*.{ts,tsx}', 'src/test-utils/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.jest },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
]);

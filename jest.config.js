const path = require('node:path');

// Fixtures are authored in New York time; the app formats in the device zone.
process.env.TZ = 'America/New_York';

const { listRoutes } = require('./scripts/routes.mjs');

module.exports = {
  globals: {
    COURIO_APP_DIR: path.join(__dirname, 'src', 'app'),
    COURIO_ROUTES: listRoutes().map((r) => r.url),
  },
  preset: 'jest-expo',
  cacheDirectory: '<rootDir>/node_modules/.cache/jest',
  resolver: 'react-native-reanimated/jest/resolver',
  // RN's StatusBar clears a leftover fake immediate with the real clearImmediate, which corrupts Node's immediate counter and spins the loop.
  fakeTimers: { doNotFake: ['setImmediate', 'clearImmediate'] },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base|standard-navigation|zustand))',
    '/node_modules/react-native-reanimated/plugin/',
    '/node_modules/@react-native/babel-preset/',
  ],
  testMatch: ['<rootDir>/src/**/__tests__/**/*.test.{ts,tsx}'],
  testPathIgnorePatterns: ['/node_modules/', '/.expo/', '/dist/'],
  collectCoverageFrom: [
    'src/{design-system,motion,services,store,components}/**/*.{ts,tsx}',
    '!src/**/__tests__/**',
    '!src/services/fixtures/**',
  ],
};

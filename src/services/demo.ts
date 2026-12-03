// Demo mode unlocks the mock-only helpers: the demo PIN and OTP hints and the simulated biometric unlock.
export const demoModeFrom = (dev: boolean, flag: string | undefined) => dev || flag === '1' || flag === 'true';

// On in development and in public demo builds (EXPO_PUBLIC_DEMO_MODE=1); off in any other release build.
export const DEMO_MODE = demoModeFrom(__DEV__, process.env.EXPO_PUBLIC_DEMO_MODE);

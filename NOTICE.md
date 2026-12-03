# Notices

Courio is released under the [MIT License](LICENSE). It bundles or depends on the following third-party material.

## Fonts

- **Plus Jakarta Sans** by Tokotype, loaded through `@expo-google-fonts/plus-jakarta-sans`. Licensed under the [SIL Open Font License 1.1](https://openfontlicense.org).

## Icons

- **Lucide** icons through `lucide-react-native`. Licensed under the [ISC License](https://github.com/lucide-icons/lucide/blob/main/LICENSE).

## Sounds

- Every cue in `assets/sounds/` is generated procedurally by `scripts/generate-sounds.mjs` (`npm run sounds:generate`). No recorded or sampled audio is included. The sounds are covered by the MIT License.

## Illustrations and art

- All illustrations, maps, the logo and the wordmark are vector art drawn in code (`src/illustrations`, `src/components`) with `react-native-svg` and are covered by the MIT License. No stock or third-party imagery is included.

## Demo behaviour

- "Unlock with Face ID / fingerprint" on the lock screen is simulated for the demo: `expo-local-authentication` is not installed, so it succeeds without a real biometric check. It is offered only in demo mode (see [docs/DEMO-NOTES.md](docs/DEMO-NOTES.md)). Add that module before shipping biometric unlock.

Other npm dependencies keep their own licences, listed in each package under `node_modules`.

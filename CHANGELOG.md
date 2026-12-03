# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Security

- Opening `/signing-in` directly no longer creates a session; the demo PIN never unlocks a PIN the user has set, and a lost PIN vault asks for the password.
- Demo PIN, OTP hint and simulated biometric unlock work only in demo mode (development or `EXPO_PUBLIC_DEMO_MODE=1`); changing the PIN asks for the current one.
- Sign-out and account deletion clear every store with personal data and the mock backend; support chat is no longer public; analytics is off until the user opts in.

### Changed

- One app clock (`clockNow`, `nowIso`, `freezeClock`); fixtures sit around the real time, and chat day separators and delivery windows follow the device zone and DST.
- Architecture guide moved to `docs/ARCHITECTURE.md`; removed unused exports and the unrunnable `visual-diff` script.

## [1.0.0] - 2026-12-02

### Added

- Expo SDK 58 / React Native 0.88 / Reanimated 4 delivery app kit for iOS, Android and web from one TypeScript codebase.
- Flows for send, live tracking, wallet, rider mode, business tools, onboarding and auth, on fixtures with no backend.
- `createTheme` with four presets (`courio`, `ocean`, `forest`, `mono`), light and dark, and automatic WCAG AA companion colours.
- Design-system primitives, shared composites, original SVG illustrations and maps driven by the theme palette.
- Motion tokens and hooks that respect reduce motion, plus procedurally generated sound cues and haptics.
- Demo PIN lock with simulated biometric unlock, deep-link guards, text size, motion and sound preferences.
- Jest and Testing Library suite with route smoke tests across schemes and presets.
- Audit scripts for tokens, icon alignment, contrast and worklets; Playwright and Android screenshot tools.
- Open-source project files: MIT license, contributing guide, code of conduct, security policy, CI and docs.

[Unreleased]: https://github.com/abdulrehmankz1/courio-react-native-ui-kit/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/abdulrehmankz1/courio-react-native-ui-kit/releases/tag/v1.0.0

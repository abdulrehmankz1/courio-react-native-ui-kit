<div align="center">

# Courio

**A themeable courier and parcel-delivery UI kit for Expo and React Native.**
Send, live tracking, wallet, rider mode and business tools in one TypeScript codebase.

![Expo SDK 58](https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo&logoColor=white)
![React Native 0.88](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Platforms](https://img.shields.io/badge/platforms-iOS_%7C_Android_%7C_Web-444)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

<img src="docs/assets/hero-light.png" alt="Courio Home, live tracking and Wallet screens in light mode" width="100%" />
<img src="docs/assets/hero-dark.png" alt="Courio Home, live tracking and Wallet screens in dark mode" width="100%" />

</div>

> **Honest summary:** Courio is a **UI kit with a mock backend**. All data is demo data, and there are no real payments, maps or auth server. It was tested on **Android emulators only**. It is not an App Store ready app. See [Known limitations](#known-limitations-and-honest-notes).

## Screenshots

Captured on an Android emulator in Expo Go (Courio preset, English, USD). Every screen has a light and a dark version in [`docs/assets/screens/`](docs/assets/screens).

<div align="center">

| Send a parcel | Live tracking | Theme switch | Theme playground |
| :---: | :---: | :---: | :---: |
| <img src="docs/assets/gifs/send-flow.gif" width="200" alt="Home to Send flow to order review" /> | <img src="docs/assets/gifs/live-tracking.gif" width="200" alt="Live tracking with the courier moving" /> | <img src="docs/assets/gifs/theme-switch.gif" width="200" alt="Switching Courio, Ocean, Forest and Mono" /> | <img src="docs/assets/gifs/theme-playground.gif" width="200" alt="Theme playground with live preview and contrast readout" /> |

</div>

| Welcome | Home | Send: review | Live tracking |
| :---: | :---: | :---: | :---: |
| <img src="docs/assets/screens/welcome-light.png" width="200" alt="Welcome" /> | <img src="docs/assets/screens/home-light.png" width="200" alt="Home" /> | <img src="docs/assets/screens/send-review-light.png" width="200" alt="Send review" /> | <img src="docs/assets/screens/track-live-light.png" width="200" alt="Live tracking" /> |
| <img src="docs/assets/screens/welcome-dark.png" width="200" alt="Welcome, dark" /> | <img src="docs/assets/screens/home-dark.png" width="200" alt="Home, dark" /> | <img src="docs/assets/screens/send-review-dark.png" width="200" alt="Send review, dark" /> | <img src="docs/assets/screens/track-live-dark.png" width="200" alt="Live tracking, dark" /> |

| Wallet | Orders | Rider home | Rider navigate |
| :---: | :---: | :---: | :---: |
| <img src="docs/assets/screens/wallet-light.png" width="200" alt="Wallet" /> | <img src="docs/assets/screens/orders-light.png" width="200" alt="Orders" /> | <img src="docs/assets/screens/rider-home-light.png" width="200" alt="Rider home" /> | <img src="docs/assets/screens/rider-navigate-light.png" width="200" alt="Rider navigate" /> |
| <img src="docs/assets/screens/wallet-dark.png" width="200" alt="Wallet, dark" /> | <img src="docs/assets/screens/orders-dark.png" width="200" alt="Orders, dark" /> | <img src="docs/assets/screens/rider-home-dark.png" width="200" alt="Rider home, dark" /> | <img src="docs/assets/screens/rider-navigate-dark.png" width="200" alt="Rider navigate, dark" /> |

| Business dashboard | Profile | Theme playground | Component showcase |
| :---: | :---: | :---: | :---: |
| <img src="docs/assets/screens/business-dashboard-light.png" width="200" alt="Business dashboard" /> | <img src="docs/assets/screens/profile-light.png" width="200" alt="Profile" /> | <img src="docs/assets/screens/theme-playground-light.png" width="200" alt="Theme playground" /> | <img src="docs/assets/screens/component-showcase-light.png" width="200" alt="Component showcase" /> |
| <img src="docs/assets/screens/business-dashboard-dark.png" width="200" alt="Business dashboard, dark" /> | <img src="docs/assets/screens/profile-dark.png" width="200" alt="Profile, dark" /> | <img src="docs/assets/screens/theme-playground-dark.png" width="200" alt="Theme playground, dark" /> | <img src="docs/assets/screens/component-showcase-dark.png" width="200" alt="Component showcase, dark" /> |

**Four built-in presets** (Courio, Ocean, Forest, Mono) re-skin every screen at runtime:

<img src="docs/assets/presets-light.png" alt="Ocean, Forest and Mono presets on Home, light mode" width="100%" />
<img src="docs/assets/presets-dark.png" alt="Ocean, Forest and Mono presets on Home, dark mode" width="100%" />

**RTL-ready:** Arabic mirrors the layout (only the tabs, Settings and Language screens are translated).

| Home (Arabic, light) | Home (Arabic, dark) | Settings (Arabic, dark) | Licences |
| :---: | :---: | :---: | :---: |
| <img src="docs/assets/screens/rtl-arabic-home-light.png" width="200" alt="Arabic Home, light" /> | <img src="docs/assets/screens/rtl-arabic-home-dark.png" width="200" alt="Arabic Home, dark" /> | <img src="docs/assets/screens/rtl-arabic-settings-dark.png" width="200" alt="Arabic Settings, dark" /> | <img src="docs/assets/screens/legal-licences-light.png" width="200" alt="Open-source licences" /> |

### Demo video

<div align="center">

[![Courio demo video: live tracking scene](docs/assets/video/courio-demo-poster.png)](docs/assets/video/courio-demo.mp4)

Watch the 49 s walkthrough (MP4, 2.3 MB)

</div>

## Why Courio

- **A complete delivery product surface**, not a component dump: 127 routes that connect end to end on demo data.
- **One theme definition skins everything.** Primitives, composites and illustrations read tokens only, and `createTheme` corrects colours to WCAG AA in light and dark.
- **Accessibility and RTL are built in**, with honest, documented limits.
- **Original art.** Illustrations, maps and the logo are vector code. No stock imagery.
- **Tested and audited.** Jest, contrast, token, icon and worklet audits ship with the repo.

## Features

| Area | What is included |
| --- | --- |
| Customer | Onboarding, sign-up and login, Home, multi-step Send flow (recipient, package, vehicle, schedule, extras, customs, multi-stop, recurring, templates, review, payment), price quote, orders, receipts, returns, claims, rating, tips, referrals, promos, address book, contacts, lockers, search, scan label, notifications, help and support chat |
| Rider | Rider onboarding and documents, home with online toggle, requests, pickup, navigate, drop-off, earnings, history, shifts, zones, vehicle, payout |
| Business | Dashboard with charts, bulk send, invoices, team |
| Wallet | Balance and flip card, top-up, withdraw, request money, cards and payment methods, statements, rewards, plans and transaction detail |
| Tracking | Live map with route and courier marker, ETA, courier details, chat and call screens, guest tracking by code |
| Dynamic-Island component | `Island`: a pill that sits over the island on notch phones and falls back to a banner on Android and web ([ARCHITECTURE section 8](docs/ARCHITECTURE.md#8-island-dynamic-island-companion)). It is a UI component, not an iOS Live Activity |
| Theming | `createTheme`, 4 presets, light, dark and match-system, in-app theme playground with a contrast readout and copy-code |
| Accessibility | Labels and roles, 44 pt targets, text-size preference, reduce motion, haptics and sound toggles, spoken announcements, WCAG AA contrast checks |
| Internationalisation | RTL-ready, i18n scaffolding with 6 language tables (tabs, Settings, Language screen); 9 currencies with static demo exchange rates; the wallet is a USD account by design |
| Legal screens | Terms, privacy, data, permissions and generated open-source licences |
| Developer tools | 127 routes (`npm run routes`), component gallery at `/showcase`, route smoke tests, screenshot scripts |

## Quickstart

```bash
npm install
npx expo start
# open the project in Expo Go (scan the QR code), or press a for Android / i for iOS simulator
```

The bundle id is the placeholder `com.example.courio`; change it before you ship.

Demo login: **any phone number, OTP `123456`, PIN `2580`**. These work only in demo mode (development builds, or `EXPO_PUBLIC_DEMO_MODE=1`) and are public by design. See [docs/DEMO-NOTES.md](docs/DEMO-NOTES.md). Requires Node 22.

## Customise in 1 minute

Add a preset in `src/design-system/presets.ts`:

```ts
import { createTheme } from '@/design-system';

export const acme = createTheme({
  name: 'acme',
  label: 'Acme',
  primary: '#7C3AED',      // the only required colour
  primaryDark: '#A78BFA',  // optional: primary in dark mode
  neutral: 'cool',         // 'warm' | 'cool' | 'neutral'
  radiusScale: 1.4,        // optional: rounder (or < 1 for sharper) corners
});
```

Register it in `themePresets` (or pass `<ThemeProvider themes={{ ...themePresets, acme }}>`), then run `npm run audit:contrast`.

No code yet? Open **Settings > Appearance > Theme playground** (`/settings/playground`), pick a colour, check contrast on real components, then **Copy code** or **Apply to app**. More in [docs/THEMING.md](docs/THEMING.md).

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19.3 |
| Navigation | Expo Router (file-based, typed routes) |
| Language | TypeScript (strict) |
| Animation and gestures | Reanimated 4, Worklets, Gesture Handler |
| State | Zustand (persisted with AsyncStorage) |
| Forms and validation | React Hook Form, Zod, libphonenumber-js |
| Graphics | react-native-svg, expo-linear-gradient, expo-blur, Lucide icons |
| Font | Plus Jakarta Sans |
| Testing | Jest 30, jest-expo, Testing Library, Playwright (web screenshots) |

## Project structure

```
src/app            routes (Expo Router)
src/features       screens per feature
src/components     shared composites
src/design-system  tokens, theme, primitives
src/i18n           language tables and RTL helpers
src/illustrations  original SVG art driven by the theme palette
src/motion         motion tokens and hooks
src/audio          sound cues and feedback
src/accessibility  announcements and a11y helpers
src/services       models, fixtures, formatters, mock API
src/store          persisted Zustand stores
scripts/           audits, route tools, screenshot tools
docs/              architecture, theming, accessibility, QA ledger
```

Details and conventions: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Design decisions

- **One primary action per screen.** Inline actions in cards and rows are tonal, and support actions next to the primary are outline, so the brand colour always points at the next step ([docs/THEMING.md](docs/THEMING.md#call-to-action-rule)).

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` / `npm run ios` / `android` / `web` | Start the Expo dev server |
| `npm run check` | Typecheck, lint and the full Jest suite |
| `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:ci` | Run each check on its own (`test:ci` is Jest in CI mode) |
| `npm run routes:types` | Regenerate typed routes from `src/app` |
| `npm run test:routes [-- /home,/wallet]` | Render every route (or a list) in light, dark and a second preset |
| `npm run routes [-- --json]` | List every URL with sample ids |
| `npm run audit:icons [-- --strict]` | Find hand-rolled icon and text rows that should use `IconLabel` |
| `npm run audit:tokens [-- --strict]` | Find raw `colors.primary` fills that should use `primaryFill` or `primaryStrong` |
| `npm run audit:contrast [-- --all]` | Print the WCAG contrast table for every preset and scheme |
| `npm run audit:worklets` | Fail when a worklet calls a non-worklet function or a shared value is read during render |
| `npm run audit:i18n` | Audit the language tables |
| `npm run sounds:generate` | Rebuild `assets/sounds/*.wav` from the synthesiser |
| `npm run licenses` | Regenerate the open-source licence list shown in the app |
| `npm run shots:web -- --all [--dist <dir>]` | Playwright screenshots of every route (run `npx playwright install chromium` once first) |
| `npm run shots:android -- --all` | Expo Go screenshots and logcat errors on a device (Metro must be running) |
| `npm run shots:safe-area [-- --dist <dir>]` | Web screenshots with simulated notch, Dynamic Island and nav-bar insets |
| `npm run shots:pressed` | Check pressed, hover and focus states on key web screens |

Screenshot scripts write to `artifacts/`, which git ignores. In Git Bash, set `MSYS_NO_PATHCONV=1` so `/route` arguments are not rewritten to Windows paths.

## Quality

Verified results (the full list of findings and fixes is in [docs/QA-LEDGER.md](docs/QA-LEDGER.md)):

| Check | Result |
| --- | --- |
| Jest | 115 suites, 1537 tests |
| Contrast (`npm run audit:contrast`) | 464 pairs pass; `npm run audit:contrast -- --high-contrast` passes 528 pairs (text 7:1, borders 4.5:1) |
| `npm run typecheck` and `npm run lint` | Clean |
| QA ledger | 192 rows: 66 fixed and verified on device, 76 fixed and verified by jest or code reading, 13 wontfix, 29 open, 8 tooling or environment ([docs/QA-LEDGER.md](docs/QA-LEDGER.md)) |
| Devices | Android emulators (Pixel-class) with Expo Go, plus a web build for some checks. No iOS device or simulator |

## Accessibility

Courio targets WCAG 2.2 AA: labelled controls, 44 pt touch targets, text-size and reduce-motion preferences, spoken announcements for PIN and OTP entry, and contrast enforced per preset and scheme. Honest limits: **there is no iOS or VoiceOver testing**. TalkBack was run on the Android emulator for spot checks of auth, search and the pickup sheet only, and there is no formal third-party audit. Text, borders and controls are checked at 464 contrast pairs per default run and 528 in high contrast. Per-feature status is in [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md).

## Known limitations and honest notes

- **Mock backend.** Data comes from fixtures in `src/services/fixtures`. There is no real payment, map tile, geocoding, push or auth service.
- **Static exchange rates.** 9 currencies use static demo rates; the wallet is a USD account by design.
- **Session-only demo data.** Persisted stores are versioned with migrations, but the saved parcels and the wallet ledger are session-only demo data and reset on restart.
- **Placeholders and demo stubs.** Some links and actions are placeholders or call `toast.comingSoon(...)`. Biometric unlock is simulated (`expo-local-authentication` is not installed) and offered only in demo mode. The PIN lock is not a real security control.
- **Android-only testing.** Tested on Android emulators only. iOS and VoiceOver have not been tested on a device.
- **Memory finding M-01.** Memory growth of about 4 MB per navigation was measured in Expo Go (dev and non-dev bundles). No leak was identified in app code, and the production device profile is pending ([docs/QA-LEDGER.md](docs/QA-LEDGER.md), M-01).
- **i18n scope.** RTL-ready, i18n scaffolding with 6 language tables (tabs, Settings, Language screen). It is not a fully translated app.
- **Not an App Store ready app.** Auth, payments, maps, legal text and store listings need your own work. See [docs/STORE-COMPLIANCE.md](docs/STORE-COMPLIANCE.md).
- **Island is a UI component.** It is not a real iOS Live Activity.

## Roadmap

- `npx create-courio` starter generator
- Open Graph link previews (needs a backend that serves an `og:image` page per order; today the kit shares a branded PNG card plus an in-app deep link)
- Real iOS Live Activity
- Core-flow translation (English and Urdu)
- Production device memory profile (closes M-01)
- Web image sharing needs the optional `html2canvas-pro` peer of `react-native-view-shot`; without it, web copies text

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Run `npm run check` before a pull request. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md), not in public issues. Release notes are in [CHANGELOG.md](CHANGELOG.md).

## License and attribution

[MIT](LICENSE) (c) Abdul Rehman. Plus Jakarta Sans (SIL OFL 1.1) and Lucide icons (ISC) are credited in [NOTICE.md](NOTICE.md); sounds are generated in code and illustrations are original vector art. Other dependencies keep their own licences. The app lists the full production dependency tree (729 packages, including build-time packages that npm lists as production dependencies) under Legal > Open-source licences.

## Star the repo

If Courio saves you time, a star on [GitHub](https://github.com/abdulrehmankz1/courio-react-native-ui-kit) helps others find it.

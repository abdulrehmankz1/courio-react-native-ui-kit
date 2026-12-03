# Demo notes

Setup is in the [README](../README.md#quick-start). This page lists what is fake and what to replace.

## Demo credentials

Demo mode (`DEMO_MODE` in `src/services/demo.ts`) is on in development builds and in any build made with `EXPO_PUBLIC_DEMO_MODE=1` (use this for a public store or web demo). It shows the OTP and PIN hints, lets the demo PIN unlock before a PIN is set, and offers the simulated biometric unlock. In any other release build all three are off.

| Item | Value | Source |
| --- | --- | --- |
| OTP | `123456` (hint shown in demo mode) | `src/features/auth/api.ts` |
| PIN | `2580`, only in demo mode and only until the user sets a PIN | `src/features/auth/api.ts` |
| Coupons | `MOVE25`, `HELLOCOURIO`, `ABROAD12`, `PLUS30` | `applyCoupon` in `@/services` |

## Fixtures

- All data lives in `src/services/fixtures` and is served by an async mock API with simulated latency.
- Fixture data is anchored to the app clock when it loads (`clockNow()` in `src/services/time.ts`), so demo orders, transactions and chats sit around the real current time and new records read as "just now". Tests and screenshots freeze the clock with `freezeClock()` (Jest uses `2026-12-02 10:30` New York time). The active order is `ord_48213`.
- Times: every clock label and schedule day uses the device timezone through `src/services/time.ts`; live ETAs read "now + minutes left". Jest pins `TZ=America/New_York` in `jest.config.js`.
- Currency: quotes, service and plan prices show in the Settings currency through the money formatter (`useMoney`, `convertMoney`). Courio Wallet is a USD account: balance, top ups, withdrawals, cashback and past charges stay in USD, and the balance is labelled "Available balance in USD". An order keeps the currency it was placed in, so the Orders list and receipts show that amount even after you change the Settings currency; only new quotes follow the setting.
- Money is a float in major units, rounded per currency with `roundTo`; see ARCHITECTURE section 10a.
- Statement months start at local midnight of the first day, in the device time zone.
- Every fixture phone number is in a range reserved for fiction (US and Canada 555-01XX, London 020 7946 0XXX, Australian 0491 570 XXX, Berlin 030 23125 XXX); `fixture-phones.test.ts` enforces it, so Call buttons never reach a real person.
- The licence screen lists the production dependency tree from `npm run licenses`.
- Biometric unlock is simulated and offered only in demo mode; see [NOTICE.md](../NOTICE.md).
- Signing out or deleting the account runs `resetSession()`: it clears every store with personal data and restores the mock backend (`resetDemoData()`), and keeps device settings such as theme, language, accessibility and sounds.
- Privacy choices start off (analytics, personalised offers) until the user opts in.
- Guest tracking opens an order by its id. A real backend must authorise it with a share code; the mock has no server.

## Replace before shipping

| Placeholder | Where |
| --- | --- |
| Repo, support email, App Store and Play URLs | `src/components/links.ts` |
| Bundle ID and package `com.example.courio`, name, scheme | `app.json` |
| App icon, splash, adaptive icon | `assets/images` |
| Mock API and fixtures | `src/services` |
| OTP and PIN checks | `src/features/auth/api.ts`, `src/features/auth/pin-store.ts` |
| Demo mode flag | `EXPO_PUBLIC_DEMO_MODE`, `src/services/demo.ts` |
| Biometric check | `src/features/auth/LockScreen.tsx` (install `expo-local-authentication`) |
| Privacy and store answers | [STORE-COMPLIANCE.md](STORE-COMPLIANCE.md) |

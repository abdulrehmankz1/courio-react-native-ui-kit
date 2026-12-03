# Contributing to Courio

Thanks for helping. Please read the [Code of Conduct](CODE_OF_CONDUCT.md) first.

## Setup

Requirements: Node 22, npm, and Expo Go or a simulator.

```bash
git clone https://github.com/abdulrehmankz1/courio-react-native-ui-kit.git
cd courio-react-native-ui-kit
npm ci
npx expo start
```

Use `npx expo install <package>` to add dependencies so versions match SDK 58. Never edit `ios/` or `android/` by hand.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start`, `npm run ios`, `npm run android`, `npm run web` | Start the dev server |
| `npm run typecheck` | Regenerates `.expo/types/router.d.ts` from `src/app` (no Metro needed), then `tsc --noEmit` |
| `npm run lint` | Expo ESLint |
| `npm test`, `npm run test:ci` | Jest (watch-friendly / CI mode) |
| `npm run check` | Typecheck, lint and tests |
| `npm run test:routes` | Render every route in light, dark and a second preset |
| `npm run routes` | List every URL |
| `npm run audit:tokens` | Raw `colors.primary` fills |
| `npm run audit:icons` | Hand-rolled icon and text rows |
| `npm run audit:contrast` | WCAG contrast table (fails on any miss) |
| `npm run audit:worklets` | Worklet usage checks |

The full script list, including screenshot tools, is in the [README](README.md#scripts).

## Code style

- TypeScript strict, named exports (route files default-export), no `any`.
- Tokens only: colours, spacing, radius and type come from `useTheme()` and `Text` variants. No hex values, raw spacing numbers or `fontFamily` in `src/features`.
- Import from the barrels (`@/design-system`, `@/components`, `@/motion`, `@/services`, `@/store`), not deep paths.
- Data comes from `@/services` only. Never import fixtures into UI.
- Comments: one line at most, only when necessary.
- No dead buttons: unbuilt actions call `toast.comingSoon(...)`.
- Motion uses `@/motion` tokens and must respect reduce motion.
- Tests are required for new behaviour: `__tests__/*.test.tsx` next to the code, using `@/test-utils`.

The binding rules are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Add a screen

Follow section 13 of [ARCHITECTURE.md](docs/ARCHITECTURE.md#13-how-to-add-a-screen-checklist):

1. Add a thin route file under `src/app/`.
2. Build `src/features/<feature>/<Name>Screen.tsx` from `Screen`, `FormScreen`, `ListScreen` or `AuthLayout`.
3. Load data with `useService` and render states through `AsyncView` or `ListScreen`.
4. Add a smoke test with `renderRoute`.
5. Check light and dark, every preset, large text, reduce motion and 44 pt touch targets.
6. Run `npm run check`.

## Pull request checklist

- [ ] `npm run check` passes
- [ ] `npm run audit:contrast` passes; `audit:tokens` and `audit:icons` report nothing new
- [ ] Tests added or updated
- [ ] No hard-coded colours, no dead buttons
- [ ] Checked in light and dark, large text and reduced motion
- [ ] Screenshots attached for UI changes
- [ ] Docs or CHANGELOG updated when behaviour changes

## Commits

Use a single-line imperative subject, for example `Add rider payout screen`. Conventional prefixes (`feat:`, `fix:`, `docs:`) are welcome. Keep pull requests focused.

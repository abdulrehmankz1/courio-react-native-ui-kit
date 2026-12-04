# Architecture and conventions

Binding rules for every screen and composite. Extend a primitive instead of forking it locally. Folder overview: [README](../README.md#customise-in-1-minute); theming: [THEMING.md](THEMING.md).

## 1. Customise in 1 minute (theme-based kit)

The whole app is skinned by **one theme definition**. Every primitive, composite and illustration reads only theme tokens, so a preset swap re-skins everything at runtime.

```ts
// src/design-system/presets.ts — add your brand:
import { createTheme } from '@/design-system';

export const acme = createTheme({
  name: 'acme',
  label: 'Acme',
  primary: '#7C3AED',          // required: the only colour most brands need
  primaryDark: '#A78BFA',      // optional: primary used in dark mode
  neutral: 'cool',             // 'warm' | 'cool' | 'neutral' grey ramps
  primaryLabel: 'auto',        // optional: 'auto' | 'light' (white label) | 'dark' (ink label) on solid fills
  status: { success: '#16A34A' },        // optional overrides
  light: { canvas: '#F8F7FF' }, dark: {}, // optional token overrides
});
// then add it to `themePresets`, or pass `<ThemeProvider themes={{ ...themePresets, acme }}>`.
```

- `createTheme(input)` returns `{ name, label, swatch, light: ThemeColors, dark: ThemeColors }`. From `primary` it derives primaryDeep/Pressed/Soft, the accessible companions below, the brand tints `peach`/`peachSoft` (the hero tints), gradients, ripple, scrim, skeleton and shadow colours.
- **Any brand colour you pass is auto-corrected for accessibility (WCAG 2.2 AA).** `primary` stays exactly as given for brand use (illustrations, `gradientBrand`, hero art, accents). Per scheme, `createTheme` derives companions with an OKLCH lightness search that keeps hue and chroma and moves only as far as needed:
  - `primaryFill` + `onPrimary`: solid fills (buttons, checkbox, switch, filled cards, `gradientPrimary`) with ≥ 4.5:1 for the label. White label by default; ink label when the brand colour is inherently light (yellow, lime, pastel) or `primaryLabel: 'dark'`.
  - `primaryText`: ≥ 4.5:1 on canvas/surface/elevated/sunken, `primarySoft` and `peach` (links, text buttons, active labels). `primaryStrong`: ≥ 3:1 for non-text UI (focus ring, radio, progress, chip border, icons). `inversePrimary`: ≥ 4.5:1 on an inverse (`text`-coloured) surface.
  - Status: `successText/warningText/dangerText/infoText` (≥ 4.5:1 on surfaces and their `…Soft` tint) and `successFill/onSuccess` … `infoFill/onInfo` (≥ 4.5:1 label pairs).
  - `textSubtle` is raised to ≥ 4.5:1 on every surface.
  - `<Text color="primary">` (and `success|warning|danger|info|primaryDeep`) resolves to the `…Text` companion; `<Icon color="primary">` resolves to `primaryStrong` and status icons to `…Text`. Raw `colors.primary` is brand-only: do not use it for text or labels.
  - Role rule (no "two oranges"): solid fills that carry text or a glyph (buttons, checkbox, switch, timeline nodes, chat bubbles) use `primaryFill` + `onPrimary`; selection strokes, indicators and focus rings use `primaryStrong`; text uses `primaryText`. Raw `primary` is for illustrations, `gradientBrand` and decorative accents with nothing on top. `npm run audit:tokens` lists raw `colors.primary` fills in `src/features` and `src/components` (`--strict` fails on any; mark a deliberate decorative use with an `audit-tokens-ignore` comment on the line above).
  - Disabled convention: filled controls (Button, filled/tonal IconButton, HoldToConfirm, SwipeToConfirm) turn into a neutral wash (`disabledColors(colors, isDark)`: `text` at 7% light / 12% dark) with a `textSubtle` label, keep their shape and size, and are never a faded brand fill. Ghost/plain controls fade with `opacity.disabled`.
  - Explicit `light`/`dark` token overrides are applied last and are not corrected (neutral overrides such as `canvas` are, since companions are derived against them). Run `npm run audit:contrast` to print every pair per preset and scheme; it exits non-zero on any failure.
- Presets (`themePresets`): `courio` (orange, the default, exact spec colours), `ocean` (blue, cool), `forest` (green), `mono` (black, which inverts to white primary in dark mode).
- Runtime switch: `const { preset, setPreset, presets } = useThemePreset()`; light/dark/system: `useThemePreference()`. Both persist through `usePreferencesStore` (AsyncStorage). A subtree with a fixed scheme (the rider cockpit): `<ThemeScope scheme="dark">`; read another scheme's tokens with `useThemeScope('dark')`.
- Illustrations: `const { illustration } = useTheme()` (or `useIllustrationPalette()`) holds a `Palette` built with `paletteFromBrand` for the current preset and scheme. **Always pass it:** `<CourierHero palette={illustration} />`. Any illustration element can go into `EmptyState illustration={…}`, `AuthLayout art={…}` and `PromoCard art={…}`.

## 2. Folder structure and layering

```
src/app/**            routes only: thin files that compose a feature screen; layouts live here
src/features/<feature>/ screens, feature-only parts and hooks: auth, business, chat, discovery, home, legal, onboarding,
                      orders, profile, rider, send, settings, showcase, system, tracking, wallet
src/components/**     shared composites (cards, form fields, island, tab bar, scaffolds)
src/design-system/**  tokens, createTheme, presets, ThemeProvider, platform, primitives (one barrel)
src/motion/**         motion tokens, hooks, entering helpers, haptics
src/audio/**          sound registry, players, feedback (haptic + sound) helpers
src/services/**       typed models, fixtures, async mock API, formatters, useService
src/store/**          zustand stores (persisted where noted)
src/illustrations/**  SVG art driven by the theme palette (never imports the design system)
```

Rules:
1. A route file in `src/app` is ≤ 15 lines: `export default function X() { return <XScreen />; }`, re-exporting from `src/features/<feature>`. A simple screen may compose directly in the route file if it stays small.
2. Features import from the barrels `@/design-system`, `@/components`, `@/motion`, `@/services`, `@/store` and `@/illustrations`, never from deep paths inside them (exception: `@/illustrations/palette`).
3. Data comes only from `@/services`: async functions (simulated 450–900 ms latency) plus `useService`. Never import fixtures directly into UI.
4. No hex values, raw numbers for spacing, or `fontFamily` in features. Use `useTheme()` tokens and `Text` variants. Layout literals such as widths and aspect ratios are fine.
5. No dead buttons. Any action that isn't built yet calls `toast.comingSoon('Feature name')`, or `toast.show(...)`.
6. UI shared by more than one feature goes in `src/components`; do not duplicate it.
7. Stores live in `src/store`. A feature store that holds personal data registers its reset with `onSessionReset(name, reset)` so `resetSession()` clears it on sign-out; device settings (theme, language, accessibility, sounds) survive.

## 3. Theme and tokens API (`@/design-system`)

`useTheme(): Theme` returns `{ name, scheme, isDark, colors, illustration, spacing, radius, typography, layout, zIndex, shadow(level), maxFontScale, textScale }`.

- `colors` (ThemeColors):
  - brand: primary, primaryDeep, primaryPressed, primarySoft, onPrimary, primaryFill, primaryFillPressed, primaryText, primaryStrong, inversePrimary, peach, peachSoft
  - surfaces: canvas, surface, elevated, sunken
  - lines: line, lineStrong (dividers, decorative), control (≥ 3:1 on every surface: unchecked checkbox/radio/switch, input and OTP borders, strength-meter track, empty stars)
  - text: text, textMuted, textSubtle, textInverse
  - status: success/warning/danger/info, each with `…Soft`, `…Text`, `…Fill` and `on…` (e.g. `dangerFill`/`onDanger`)
  - effects: overlay, scrim, shadow, ripple, rippleOnPrimary, skeleton, skeletonHighlight
  - gradients: gradientHero, gradientPrimary (fill-based, label-safe at every stop), gradientBrand (vivid, decorative only)
  - misc: tabBar, thumb, island, onIsland, onIslandMuted
- `spacing`: none 0, xxs 2, xs 4, sm 8, md 12, lg 16, xl 20, xxl 24, xxxl 32, huge 40, giant 56.
- `radius`: xs 6, sm 10, md 14, lg 20, xl 28, pill 999.
- `typography` variants: display, largeTitle, title1–3, headline, body, bodyStrong, callout, subhead, footnote, caption, overline, button, buttonSmall, numeric. Font: Plus Jakarta Sans 400–800 (`fontFamily.regular…extrabold`).
- `shadow('none'|'sm'|'md'|'lg'|'xl')` gives an iOS shadow, an Android elevation, or a web boxShadow.
- `layout`: screenGutter 20, minTouch 44, headerHeight, largeTitleHeight, tabBarHeight, inputHeight 56, buttonHeight {sm 40, md 48, lg 56}, iconSize, avatarSize, hitSlop, maxContentWidth.
- `zIndex`: base, raised, sticky, header, tabBar, sheet, dialog, island, toast.
- Colour utilities: `mix(a, b, t)`, `withAlpha(hex, a)`, `contrastRatio`, `readableOn`, `ensureContrast(color, backgrounds, target)`, `solidPair(color, preference)`, `composite`, `hexToOklch`/`oklchToHex`.
- Text size preference (settings/accessibility): `usePreferencesStore().setTextSize('default'|'large'|'xlarge')` scales every `Text` and caps `maxFontSizeMultiplier`.

## 4. Platform API (`@/design-system`)

`isIOS`, `isAndroid`, `isWeb`, `isNative`, `supportsRipple`, `supportsBlur`, `platformSelect({ ios, android, web? })`, `getTopCutout(topInset)`, and `useDeviceCutout()`, which returns `{ insets, cutout: 'dynamicIsland'|'notch'|'punchHole'|'none', hasDynamicIsland (top inset ≥ 59), hasNotch, hasHomeIndicator }`.

Platform-specific files use `X.ios.tsx` + `X.android.tsx` + `X.tsx` (the base file is `export * from './X.ios'` and serves web and TypeScript). Header and Island already follow this pattern.

## 5. Primitives (`import { … } from '@/design-system'`)

| Component | Key props |
|---|---|
| `Text` | `variant`, `color` (text, textMuted, textSubtle, primary, onPrimary, success, danger…), `weight`, `align`, `tabular`, `uppercase` |
| `Icon` | `icon` (lucide component), `size` ('xs'…'xl' or a number), `color` (a token key) or `tint`, `fill` (token key, e.g. a solid star) |
| `Row` / `Column` / `Spacer` | `gap`, `align`, `justify` ('between'…), `wrap`, `padding*` (spacing tokens) |
| `PressableScale` | the base touchable: press scale, iOS haptic, Android ripple; `scaleTo`, `haptic`, `ripple`, `contentStyle` |
| `Screen` | `header?: HeaderProps`, `scroll` (true), `background` ('canvas'\|'surface'\|'peach'\|'hero'\|'primary'), `padded`, `gap`, `footer` (sticky, safe-area), `keyboard`, `onRefresh`/`refreshing`/`refreshLabel` (pull-to-refresh shows only the `RefreshTruck`; the native spinner is invisible via `useQuietRefreshControl`), `refreshControl` (replaces both), `statusBar`, `scrollY`, `scrollRef`, `overlay` (e.g. Island). Inside the tabs the content bottom also clears the raised Send button (`TAB_BAR_RAISE`), as does `StickyFooter`. A `contentStyle.paddingBottom` only sets the end gap; the inset and tab-bar clearance (`screenBottomClearance`, `useContentInsetBottom()` for custom scrollers) are always added |
| `Header` | `title`, `subtitle`, `variant` 'standard'\|'large'\|'transparent' (see §11 header system; `large`/`transparent` booleans are shorthands), `back` (auto, true, false or a function), `backLabel`, `left`, `right`, `background` (bar colour at rest; `Screen` passes its own). Back goes to `router.back()`, or `/` when there is no history (`goBack()`). |
| `Button` | `label`, `onPress`, `variant` primary/secondary/outline/ghost/danger/social, `size` sm/md/lg, `leftIcon`/`rightIcon`/`leading`, `loading`, `disabled` (neutral wash, see §3), `fullWidth` (default true). Labels never truncate: they wrap to 2 lines (centred) and on native shrink to 85% if still too long; keep labels short ("Download PDF") rather than relying on it |
| `IconButton` | `icon`, `label` (required for a11y), `variant` plain/tonal/filled/surface/outline, `size`, `badge` |
| `Input` | `label`, `leftIcon` (tint animates on focus), `secure` (eye toggle), `error` (shakes and turns red), `shakeKey` (change it to shake again on a repeated error; `TextField` passes the submit count), `helper`, `right`, `multiline`, `ref`, plus all TextInput props |
| `Card` | `variant` elevated/outlined/filled/peach/primary, `padding`, `radius`, `onPress` (becomes pressable) |
| `Chip` / `Tag` | Chip: `label`, `selected`, `onPress`, `icon`. Tag: `label`, `tone`, `variant` soft/solid/outline |
| `Badge` | `count`, `dot`, `tone` ('primary'\|'success'\|'warning'\|'danger'\|'info'\|'neutral') |
| `Avatar` | `name`, `uri`, `size`, `status` online/busy/offline, `ring`, `art` (custom artwork filling the circle). For the signed-in user always use `MeAvatar { name, size, ring, status, avatar? }` from `@/components` (reads the chosen illustration from `useProfileStore`; `useMeAvatar(name)` for the raw choice) |
| `HScroll` | horizontal scroller that bleeds to the screen edge while the first item sits on the gutter: `bleed` (true = gutter, a number, false), `gap`, plus ScrollView props. Never hand-roll `ScrollView horizontal` + negative margins |
| `Divider` | `inset`, `vertical`, `label`, `spacing` |
| `ListRow` / `ListGroup` | row: `title`, `subtitle`, `icon`, `left`, `right`, `value`, `chevron`, `destructive`, `onPress`. Group: `title`, `footer`, children separated by dividers. `SectionLabel { children, right? }` is the uppercase caption above any group/section, flush with the content edge (no extra inset); use it instead of a hand-rolled `Text variant="overline"` |
| `Switch` / `Checkbox` / `Radio` | `value`/`onValueChange`, `label` · `checked`/`onChange`/`label` (the tick draws) · `selected`/`onPress`/`label`/`description`/`control` ('leading' \| 'trailing' circle) |
| `SegmentedControl` | `options [{value,label,count?}]`, `value`, `onChange`, with a sliding indicator |
| `BottomSheet` | `visible`, `onClose`, `snapPoints` (px or '%'), `initialSnap`, `modal` (false keeps it inline, as for tracking or the map home), `dismissible`, `title`/`header`/`footer`, `onSnap`, `position` (SharedValue receiving the visible height every frame). Uses a draggable spring; iOS grabber, Android Material handle |
| `Dialog` | `visible`, `onClose`, `title`, `message`, `icon`, `tone`, `actions [{label,onPress,tone: default\|primary\|danger\|cancel}]`. iOS alert style or Material 3 |
| `ActionSheet` | `visible`, `onClose`, `title`, `message`, `options [{label,icon,onPress,destructive}]`. iOS grouped style or Material sheet |
| `useDisclosure()` | `{ visible, open, close, toggle }` for sheets and dialogs |
| `toast` / `ToastHost` | see §7 |
| `Skeleton` / `SkeletonText` / `SkeletonLine` / `SkeletonRow` | shimmer (static under reduce motion or Simple mode); `width`, `height`, `aspectRatio`, `radius` (token or px), `circle={diameter}`; `SkeletonLine { variant, lines, width }` is exactly one scaled line box of a text variant. Loading states mirror the loaded layout: build them from twins next to the real component (`ListRowSkeleton`, `TagSkeleton`, `ButtonSkeleton`, `ChipSkeleton`, `TransactionRowSkeleton`, `OrderCardSkeleton`, `PromoCardSkeleton`, `BarChartSkeleton`, `BadgeTileSkeleton`) and shared frame constants, and `Grid` for both real and loading grids |
| `EmptyState` | `title`, `message`, `illustration` or `icon`, `action`, `secondaryAction`, `compact` |
| `ProgressBar` / `ProgressRing` / `Stepper` | `value 0..1`, `tone` · ring `size`, `strokeWidth`, children shown in the centre · `steps[]`, `current`, `showLabels` |
| `AnimatedNumber` | `value`, `from`, `duration`, `decimals`, `prefix`, `suffix`, `variant`, `color` (count-up on the UI thread) |
| `SwipeToConfirm` | `label`, `onConfirm`, `tone`, `confirmedLabel`, `disabled` |
| `HoldToConfirm` | `label`, `onConfirm`, `duration` (1600 ms), `tone` (danger) |
| `KeypadNumber` | `onKey(key)`, `decimal`, `leftSlot` (e.g. a biometric button); `applyKey(current, key, {maxLength, decimals})` helper |
| `StickyFooter` | CTA area with safe-area and tab-bar padding (`Screen footer` uses it) |

`OTPInput` and `PinPad` are in `@/components` (Auth).

## 6. Composites (`import { … } from '@/components'`)

- **Scaffolds:**
  - `FormScreen { header, submitLabel, onSubmit, submitting, disabled, secondary, steps, step }`
  - `ListScreen<T> { header, load, deps, renderItem, keyExtractor, empty, top, footer, grouped }`, which handles skeleton, error with retry, empty state and pull-to-refresh
  - `AsyncView<T> { state: useService(...), children(data), skeleton, isEmpty, empty }`
  - `AuthLayout { title, subtitle, brand, art, header, footer, children }`: peach hero with a bottom card that slides up
- **Forms (react-hook-form):**
  - `TextField { control, name, ...InputProps }`
  - `PasswordField { …, showStrength }`, with `passwordStrength(pw)` and `StrengthMeter`
  - `SelectField { control, name, label, options[{value,label,description}], sheetTitle }`, which opens a BottomSheet
  - Validate with zod through `zodResolver`
- **Settings:** `SettingsGroup { title, footer }` holds `SettingsRow` rows of type `'toggle'` (value, onValueChange), `'link'` (onPress, value?) or `'value'` (value, onPress?).
- **Content:**
  - `SectionHeader { title, subtitle, actionLabel='See all', onAction }`
  - `StatCard { label, value, format, icon, delta, caption, variant }`
  - `PromoCard { eyebrow, title, subtitle, ctaLabel, onPress, art, tone: 'peach'|'primary'|'surface'|'ink'|'success' }` (every `Promo.tone` works directly)
  - `ServiceTile { …, art? }` and `ServiceGrid { items, onPress, columns: 2|3|4, art?: (item, size) => ReactNode }`; with `art` tiles use the compact illustrated layout (Home)
  - `OrderCard { order, onPress, variant }`, `OrderStatusTag`, `RouteStops`
  - `TransactionRow { tx, onPress }`
  - `Timeline { steps[{id,title,description,time,done}], animateOnMount }`: the fill line animates, the active step pulses; `animateOnMount` fills done steps one by one
  - Pickers: `StarRating { value, onChange, max, size, align: 'center'|'start' }` (with `RATING_LABELS`), `AvatarPicker { value, onChange, layout: 'row'|'grid', width, onUploadPhoto }`, `LanguagePicker { value, onSelect }` (search + `LanguageOption` list from `getLanguages`)
  - Effects: `ConfettiBurst { burst: boolean|number, shape: 'fountain'|'ring', delay, spread }`
  - Map: `InteractiveMap`, `MapAnchor`, `cityMapStreets`, `streetPoint({ v, h })`, `describeMapPoint(p)` (street names on the CityMap grid)
  - Feature composites are exported from the barrel too (`Auth`, `Send`, `Home`, `Wallet`, `Charts`, `Rider`, `Profile`, `Tracking`, `Chat`)
  - `iconFor(name)` maps fixture icon strings to lucide components
- **Island** (`Island`, plus parts `IslandIcon`, `IslandLabel`, `IslandText`, `IslandProgress`): see §8.
- **Navigation:** `TabBar`, `stackScreenOptions(theme)`, `modalOptions`, `fullScreenModalOptions`, `overlayOptions`.

## 7. Toast API

```ts
import { toast } from '@/design-system';
toast.show({ title, message?, tone?: 'default'|'success'|'error'|'warning'|'info', icon?, duration?, action?: { label, onPress } });
toast.success('Address saved'); toast.error('Card declined', 'Try another method');
toast.comingSoon('Live chat');   // use for every not-yet-real action
```
The host is mounted once in the root layout. On iOS toasts drop from the top; on Android they appear as a snackbar above the tab bar. Toasts queue (latest 3) and fire matching haptics.

## 8. Island (Dynamic Island companion)

```tsx
<Screen overlay={
  <Island
    accessibilityLabel="Courier arriving in 8 minutes"
    leading={<IslandIcon icon={Bike} />}
    trailing={<IslandLabel>8 min</IslandLabel>}
    title="Arriving soon"                          // shown on notch-phone pill / Android
    expanded={<View>…<IslandText>Sam is 1.2 km away</IslandText><IslandProgress value={0.62} /></View>}
    isExpanded={open} onExpandedChange={setOpen}  // or uncontrolled: defaultExpanded
    visible={!!activeOrder}
  />
}>
```
- On iOS with a Dynamic Island (top inset ≥ 59) it sits over the island: a black pill that keeps the camera gap between `leading` and `trailing`. Tapping it opens a near-full-width card with a spring (`springs.island`) and a content crossfade.
- On notch iPhones and web it is a black top pill under the status bar.
- On Android (`Island.android.tsx`) it is a Material heads-up pill (elevated surface, ripple) under the status bar.
- Use it on tracking, finding a courier, calls and timers.

## 9. Motion API (`@/motion`)

- Tokens:
  - `durations` (instant 90, fast 160, base 240, slow 360, slower 520, ambient 1800)
  - `easings` (standard, emphasized, decelerate, accelerate, inOut, linear)
  - `springs` (snappy, gentle, bouncy, press, sheet, island, indicator)
  - `timing(duration, easing)` and `pressScale`
- Hooks:
  - `usePressScale(to)` returns `{animatedStyle, onPressIn, onPressOut}`
  - `useShake()` returns `{animatedStyle, shake}`
  - `useCountUp(value, {duration, from})` returns a SharedValue
  - `useSpringValue(target, preset)` and `useTimingValue(target, duration)`
  - `useLoop({duration, reverse, enabled})` and `usePulse(enabled)`
  - `useReduceMotion()` returns a boolean; `useReduceMotionMode()` returns a ReduceMotion value
- Entering helpers:
  - `useEntering()(index, preset 'fadeUp'|'fadeDown'|'fade'|'zoom', step)`
  - `<StaggerItem index preset>`, `useLayoutTransition()`, `useExiting()`
  - Staggering is capped at 10 items × 55 ms
- Haptics: `haptic('selection'|'light'|'medium'|'heavy'|'success'|'warning'|'error')`. It respects the user's haptics preference and is lighter on Android.
- Reduce motion: no global `ReducedMotionConfig` (it logs a warning on every launch); layout animations take `.reduceMotion(useReduceMotionMode())` and custom animations check `useReduceMotion()`, which combine the user setting (`usePreferencesStore().setMotion('system'|'reduced'|'full')`) with the OS setting. Every custom loop must go through `useLoop`/`usePulse` or check `useReduceMotion()`.
- Rules:
  - Animate transform and opacity on the UI thread.
  - Use springs for anything the user drives, so motion stays interruptible.
  - No infinite decorative loops except purposeful status cues (pulse, radar, shimmer).
  - Durations come from the tokens.

## 10. Data API (`@/services`, `@/store`)

- Models: `Order`, `OrderStatus`, `Courier`, `TrackingEvent`, `Tracking`, `Address`, `ChatMessage`, `AppNotification`, `Promo`, `Transaction`, `PaymentMethod` (card, apple_pay, google_pay, paywallet, bank, wallet, cash), `Wallet`, `Plan`, `RewardsOverview`, `BusinessOverview`, `Invoice`, `TeamMember`, `RiderOverview`, `RideRequest`, `EarningsSummary`, `Shift`, `Zone`, `RiderDocument` (national_id, drivers_license, vehicle_registration, insurance), `Faq`, `Language`, `Country`, `Achievement`, `Contact`, `ParcelTemplate`, `Vehicle`, `ServiceItem`, `Quote`, `Money {amount, currency}`.
- Async API functions:
  - Account, orders and tracking: `getCurrentUser`, `getAddresses`/`getAddress`, `getOrders(filter?: 'active'|'completed'|'cancelled')`, `getOrder(idOrCode)`, `getActiveOrder`, `getTracking(id)`, `getCourier`
  - Chat and notifications: `getChat(threadId)` (`'courier_ord_48213'`, `'support'`), `sendChatMessage`, `getNotifications`, `markNotificationsRead`
  - Promos and wallet: `getPromos`/`getPromo`, `getWallet`, `getTransactions`/`getTransaction`, `getPaymentMethods`, `getRewards`, `getPlans`
  - Business: `getBusinessOverview`, `getInvoices`, `getTeam`
  - Rider: `getRiderOverview`, `getRideRequest`, `getEarnings('daily'|'weekly'|'monthly')`, `getShiftWeek`, `getZones`, `getRiderDocuments`, `getRiderHistory`, `getRiderVehicles`, `getRiderReviews`, `getPayoutOverview`
  - Lockers: `getLockers()` (each `Locker.map` names its CityMap streets)
  - Catalogue: `getFaqs`, `getLanguages`, `getCountries`, `getServices`, `getAchievements`, `getContacts`, `getTemplates`
  - Quotes and search: `getVehicles({weightKg, distanceKm})`, `quote(input)`/`computeQuote`, `applyCoupon(code)` (valid codes: MOVE25, HELLOCOURIO, ABROAD12, PLUS30), `searchAll(q)`
  - Unknown IDs throw `ServiceError('not_found')`
  - `resetDemoData()` restores the mock backend to its fixtures; `resetSession()` calls it
- Clock: `clockNow()` / `nowIso()` are the one app clock (real time; `freezeClock(at)` fixes it for tests and screenshots). Fixtures are anchored to the clock when they load (`NOW`), and every "now" default reads `nowIso()`, so new records and fixtures agree.
- Demo mode: `DEMO_MODE` is on in development or with `EXPO_PUBLIC_DEMO_MODE=1`; it gates the demo PIN, the OTP hint and the simulated biometric unlock.
- Constants: `ACTIVE_ORDER_ID = 'ord_48213'` (in transit, progress 0.62), `ORDER_STATUS_LABEL`, `ACTIVE_STATUSES`.
- Formatting: `formatMoney(m, {compact, sign, decimals, locale})` (Intl with a symbol fallback; USD by default; EUR, GBP, AED, JPY and others supported), `formatDate`, `formatTime`, `formatClockMinutes`, `formatRelative`, `formatDayLabel` (Today / Yesterday / weekday), `formatTimer` (mm:ss), `formatWeight`, `formatDuration`, `formatDistance`, `formatPhone`, `maskCard`, `initials`, plus `groupConsecutive(items, keyOf)` for day groups and `DAY_MS`/`HOUR_MS`/`MINUTE_MS`.
- Usage:
```ts
const orders = useService(() => getOrders('active'), []);
return <AsyncView state={orders} isEmpty={(o) => !o.length}>{(list) => list.map(...)}</AsyncView>;
```
- Stores:
  - `useAuthStore` (persisted: status, signIn/signOut/lock/unlock, pinSet, biometricEnabled, accountType)
  - `useOnboardingStore` (persisted: hasOnboarded, languageCode, …)
  - `useRoleStore` (persisted: role customer/rider, riderOnline)
  - `useSendDraftStore` (send wizard draft: pickup, drop, stops, package, vehicleId, schedule, recipient, extras, paymentMethodId; `setStops(stops, drop?)`, `reset()`)
  - `usePreferencesStore` (persisted: theme, preset, motion, textSize, haptics, appIcon, soundsEnabled, volume, tapSounds, launchSound; see §14)
  - `useProfileStore` (persisted: `overrides` {firstName, lastName, email, phone, city} and `avatar`, `updateProfile(fields, avatar?)`), the one source for profile setup and edit profile
  - `useAuthStore.savePin/clearPin` keep the app PIN in `pinVault` (expo-secure-store; browser storage on web)
  - `useStoresHydrated()` is true once auth, onboarding and preferences have restored

### 10a. Money

- `Money.amount` is a JavaScript number in major units (dollars, not cents), rounded to the currency's digits (2, or 0 for JPY). It is float arithmetic, fine for a demo; with a real payment provider (Stripe, Adyen) keep minor-unit integers at the API boundary and convert there (`toMinor` / `fromMinor`).
- `roundTo(amount, currency)` in `@/services` is the one rounding rule; `convertMoney` and `convertUsd` round with it, and sums of lines must too. Do not write `Math.round(x * 100) / 100` (wrong for JPY).
- `formatMoney` never throws: an unknown currency code prints as its ISO code, and amounts that round to zero print without a sign.

### 10b. Persisted stores

- Every persisted store is built with `persistOptions(name, partialize, migrate?)` from `@/store`: a `version`, a `migrate` hook and a deep merge over the current defaults, so a key added to a default object reaches users who saved the old shape.
- A shape change defaults cannot cover (rename, retype) needs `STORE_VERSION` raised and a `migrate(persisted, version)` that upgrades the old data.
- The persisted rider trip history is capped (`MAX_RIDER_TRIPS`).
- A saved custom theme is validated on load and dropped when invalid. `custom` is a reserved preset name.

### 10c. Routes with parameters

- `/wallet/success` only renders a receipt whose reference was issued in this session (`makeReference`); a link with an unknown kind, currency or amount, or a reference this session never issued, redirects to `/wallet`.

## 11. Navigation conventions

- Root `src/app/_layout.tsx` loads the fonts and holds the splash until the fonts and the launch stores (`useStoresHydrated()`) are ready. `unstable_settings.anchor = '(tabs)'` keeps the tabs under deep-linked full-screen modals; the splash clears that anchor before routing. Its provider tree is GestureHandlerRootView, SafeAreaProvider, ThemeProvider, then the navigation theme. It renders a Stack (no native headers) and mounts ToastHost.
- Every screen draws its own `Header` through `Screen header={…}`.
- **Header system** (one rule): `large` for top-level destinations and hub/list screens (settings, help, notifications, addresses, contacts, templates, offers): large title that collapses into the bar. `standard` for tasks, details and wizard steps: centred title + back (+ step/close), resting on the screen colour (no band) with a hairline once content scrolls. `transparent` for auth, onboarding, hero and system/state screens: back only, no bar until scrolled. Stacks set the default with `<HeaderDefaults variant>` in their `_layout.tsx` (`(auth)`, `(onboarding)`, `system`: transparent; `send`, `wallet`, `rider`, `settings`, `orders`, `track`, `help`: standard); a screen overrides with `header.variant`. Hero/peach backgrounds default to transparent.
- Groups and stacks:
  - Groups: `(onboarding)`, `(auth)`, `(tabs)`
  - Folder stacks: `send`, `wallet`, `rider`, `business`, `settings`, `help`, `orders`, `system`, `services`, `track`, `promos`, `addresses`
  - Dynamic leaf routes (`chat/[id]`, `call/[id]` and others) sit in the root stack
- Presentation:
  - Modals: `quote` (modal); `scan`, `call/[id]` and `delivered/[id]` (full-screen fade); `(auth)/signing-in` (transparent overlay)
  - Animations: the iOS default push with full-screen swipe-back; Android `fade_from_bottom`
- Tabs: home, orders, wallet and profile, with a raised centre **Send** button that pushes `/send`. The custom `TabBar` is a translucent blur on iOS and a Material 3 pill indicator on Android. It hides when the keyboard opens. `Screen` and `StickyFooter` pad for it automatically through `BottomTabBarHeightContext`.
- Typed routes are on, so use string hrefs: `router.push('/orders/ord_48213')`, `router.push({ pathname: '/track/[id]', params: { id } })`, `router.replace('/home')`, `<Link href="/wallet/topup">`. Read params with `useLocalSearchParams<{ id: string }>()`.
- URL map notes:
  - Groups add no segment, so `(tabs)/home` is `/home` and `(auth)/login` is `/login`.
  - **The onboarding notification permission route is `(onboarding)/enable-notifications`** (`/enable-notifications`), because `/notifications` is the notifications inbox.
- Auth gating: `useRouteGuard` (`src/features/auth/route-guard.ts`) in the root layout redirects any URL the session may not see to `/language`, `/welcome` or `/lock`, and resumes it afterwards. Public routes: the splash, onboarding, system notices, legal, the help index, guest tracking and the not-found page. The splash (`index`) routes by the stored session with `router.replace`.

## 12. Naming conventions

- Files:
  - Components use PascalCase (`OrderCard.tsx`); hooks are `use-*.ts` or live inside the component file; routes are kebab-case.
  - Screens are named `<Name>Screen` and live in `src/features/<feature>/<Name>Screen.tsx`, with a feature `index.ts` barrel.
- Exports and types:
  - Use named exports everywhere except route defaults.
  - Props types are `<Component>Props`.
  - No `any`, and no hardcoded user-facing amounts: use `formatMoney`.
- Copy: write it to name the action ("Confirm pickup", not "Submit"). Use realistic international fixtures and no lorem ipsum.
- Comments only when truly necessary, one line at most.

## 13. How to add a screen (checklist)

1. Add the route file under `src/app/`.
2. Create `src/features/<feature>/<Name>Screen.tsx` and compose it from `Screen`, `FormScreen`, `ListScreen` or `AuthLayout`, plus primitives and composites.
3. Load data with `useService(() => getX(id), [id])`, and render loading, empty and error states through `AsyncView` or `ListScreen`.
4. Make the route file a one-liner: `export default function … { return <NameScreen />; }`.
5. Every pressable either navigates to an existing typed route or calls `toast.comingSoon(...)`/`toast.show(...)`.
6. Add the signature motion with `@/motion` hooks or presets, and check it with reduce motion turned on.
7. Check light and dark mode, every preset (`useThemePreset().setPreset('ocean')`), large text, and a 44 pt minimum for touch targets.
8. Run `npx tsc --noEmit`, `npx expo lint`, and `npx expo export -p web` / `-p android`.

### 13a. Testing helpers (`@/test-utils`)

- Commands: `npm test` (unit + core route smoke), `npm run test:routes` (every route × light/dark/ocean; `npm run test:routes -- /home,/wallet` for a subset), `npm run check` (typecheck + lint + tests), `npm run lint`, `npm run typecheck`, `npm run audit:icons`.
- Tests live in `__tests__/*.test.tsx` next to the code. Jest runs the real Reanimated (fake timers advance animations), real stores and services; RNTL v14 APIs are async (`await render`, `await fireEvent.press`, `userEvent.setup()`).
- Components: `await renderWithProviders(ui, { scheme: 'light'|'dark', preset: 'courio'|'ocean'|'forest'|'mono', motion: 'full'|'reduced', textSize, metrics })` wraps GestureHandlerRootView, SafeAreaProvider (iPhone 402×874 insets by default; `androidMetrics` available), ThemeProvider, the root `ReducedMotionConfig` and ToastHost. Call `resetAppState()` in `beforeEach` (stores, toasts, safe-area defaults). Tests run on a frozen clock (`jest.setup.ts`).
- Routes: import only from `@/test-utils/router` (it must load before the app so expo-router's mocks apply). `await renderRoute('/orders/ord_48213', { scheme: 'dark', preset: 'ocean' })` renders the real root layout at that URL, then advances fixture latency (`settle`, default 1500 ms, fake timers). `renderScreen(<MyScreen />, env)` renders one element as the only route, for anything that uses `Header`/`Screen`. `advanceTime(ms)`, `ALL_ROUTES`, `fireEvent`, `screen` are re-exported.
- Feature smoke test template: `describe.each(['light','dark'] as const)('%s', (scheme) => it('renders', async () => { await renderRoute('/wallet', { scheme }); expect(screen.getByRole('header', { name: 'Wallet' })).toBeOnTheScreen(); }));`
- Device and web screenshots: `node scripts/android-shots.mjs --all` (Expo Go deep links, light+dark screenshots, ReactNativeJS logcat → `artifacts/android-shots/<ts>/summary.json`; Metro must be running) and `node scripts/web-shots.mjs --all [--dist dist]` (Playwright 402×874 + 440×956, light+dark, console errors; one-time `npx playwright install chromium`). Both accept `--routes a,b` and `--dry-run`; `node scripts/routes.mjs` lists the URLs with sample ids.

### 13b. Icon + text alignment

- Never hand-roll an icon beside text. Use `IconLabel { label, icon, trailingIcon, leading, trailing, variant, weight, color|tint, iconColor|iconTint, iconSize, gap, align: 'center'|'start', justify, fill, numberOfLines }`. Icon size, stroke and gap derive from the text variant; the icon sits in a one-line slot moved down to the font's x-height centre (`OPTICAL_ICON_OFFSET_EM`, from Plus Jakarta Sans metrics) and scales with OS font size. `align="start"` pins the icon to the first line of wrapping text; long labels shrink and truncate without moving the icon.
- `Button`, `Chip`, `Tag`, `ListRow` (value + chevron), `Input` icons, iOS `Header` back label, `Toast`, `ActionSheet`, `StatCard`, `SelectField`, `Timeline` and `RouteStops` already use it. For custom glyphs (dots, status nodes) wrap them in `<IconSlot metrics={useTextMetrics(variant)}>`.
- Icons inside their own sized tile (avatar, 36–44 px service/transaction tiles) are media and centre on the text block; that is intended.
- `Text` turns off Android font padding (`includeFontPadding: false`, `textAlignVertical: 'center'`) and rounds scaled line heights, so glyph boxes match iOS and web.
- `npm run audit:icons` lists hand-rolled rows; mark a deliberate exception with an `audit-icons-ignore` comment on the line above.

### 13c. Safe areas

- Portrait only (`app.json` `orientation: portrait`); Android is edge-to-edge in SDK 58, so every screen draws under the status and navigation bars and must pad itself. The root `SafeAreaProvider` gets `initialMetrics={initialWindowMetrics}` so the first frame already has insets.
- Use the shared primitives first: `Screen` pads top (no header), left/right and bottom; `Header` pads the status bar / Dynamic Island / punch-hole; `StickyFooter` (and `Screen footer`) pads the home indicator, Android nav bar or tab bar; `BottomSheet` puts the bottom inset inside the sheet and never rises above `insets.top + spacing.sm`; `ActionSheet` pads the bottom; the Toast host clears the Island (iOS top) and the nav bar + tab bar (Android bottom).
- For custom overlays (map buttons, floating panels, FABs) call `useScreenInsets()` from `@/design-system`: `{ top, right, bottom, left, device, tabBar, keyboard }`. `bottom` is the tab bar height inside the tabs, otherwise the device inset, and `0` while the keyboard is open (the keyboard already covers the home indicator, so never add both). `device` is the raw inset, `tabBar` the `TabBar` height (also `useTabBarHeight()`), `keyboard` from `useKeyboardVisible()`.
- iOS `presentation: 'modal' | 'formSheet'` routes (`quote`, `rider/request`) wrap their screen in `<SafeAreaBoundary>`, which re-measures insets inside the sheet so the header does not add the Island gap a second time. Full-screen modals (`call`, `delivered`, `scan`) and transparent overlays use the window insets as normal.
- Hero art may bleed under the status bar (`Screen safeTop={false}`, `AuthLayout`), but text and buttons sit below `insets.top`.
- Tests: `renderWithProviders(ui, { metrics })` / `renderRoute(url, { metrics })` with `safeAreaPresets` from `@/test-utils` (`iPhone17Pro` 62/34, `iPhoneSE` 20/0, `androidPunchHole` 32/24, `androidThreeButton` 0/48). Screen bodies expose `testID="screen-body"`, footers `testID="sticky-footer"`. See `src/design-system/__tests__/safe-area.test.tsx`.
- Web evidence: `node scripts/safe-area-shots.mjs [--dist dist]` injects the insets into the web safe-area provider, draws the Island / nav bar on top and writes `artifacts/safe-area/<profile>/<route>.png` (runs Expo web on port 8092 when no `--dist`).

## 14. Sound & feedback (`@/audio`)

Sound is a garnish, not a soundtrack: a few warm, short cues at moments that matter. Most taps stay silent.

- **Assets:** `npm run sounds:generate` synthesises the set into `assets/sounds/*.wav` with `scripts/generate-sounds.mjs` (pure Node, deterministic, original, licence-free). The sounds are 16-bit mono at 22.05 kHz; the splash jingle is 44.1 kHz. They are marimba, pluck and FM-bell voices in one C major pentatonic key, with a small Schroeder reverb, a 30 Hz high-pass and a warm low-pass. Each is normalised on its loudest 300 ms window: events −16 dBFS, loops −17, UI −22, radar −24, tap −34, with peaks ≤ −1.5 dBFS. One-shots start and end at exactly 0. Loops are rendered over four periods, and the third is kept so the seam is continuous. The generated files are checked in. `src/audio/__tests__/wav.test.ts` checks format, length, level, peak, DC, edges, seam and spectrum. It cannot judge taste, so listen on a phone after any change.
- **Registry:** `sounds` in `src/audio/sounds.ts` (`SoundId`, `tier: 'ui'|'event'|'alert'`, `group`, `label`, `use`, `loop?`, `tap?`). Add a sound by adding it to the generator and the registry. The registry test fails if a file and an id don't match.
- **API:**
  - `sound.play(id, { volume?, loop?, tap?, preview? })`, `sound.stop(id)`, `sound.stopAll()`, `sound.preload(ids)` and `sound.releaseAll()`.
  - Hooks:
    - `useSound(id)` returns `{ play, stop }`. It preloads the sound and stops its loop on unmount.
    - `useLoopingSound(id, active)` loops while `active` and stops on false or unmount.
    - `usePeriodicSound(id, everyMs, active, firstDelayMs)`.
  - `playLaunchSound()` plays once per cold start.
  - `toast.notify(title, message)` shows an info toast and plays `notify`.
- **Feedback** (haptic + sound in one call, each following its own preference):
  - `feedback.success | error | notify | tap | toggle | confirm | swipeComplete | match | delivered | courierArrived | customerComing | messageSent | messageReceived`
  - `cue(id, hapticKind | null)` for one-offs.
  - Use these at single call sites instead of `haptic()` when the moment deserves sound.
- **Engine rules:**
  - One lazily created `createAudioPlayer` per id. It is reused, and a replay restarts it (`seekTo(0)` + `play()`).
  - Every player is `remove()`d when the app goes to the background.
  - Audio mode: `playsInSilentMode: false` (respects the iOS silent switch and Android silent/vibrate), `interruptionMode: 'mixWithOthers'` (the user's music keeps playing), `shouldPlayInBackground: false`, no recording.
  - Alert loops switch to `'duckOthers'` while they play, then switch back.
  - The `expo-audio` plugin runs with `microphonePermission: false`, `recordAudioAndroid: false` and `enableBackgroundPlayback: false`. Those take effect in dev or production builds; Expo Go keeps its own native config.
- **Anti-stacking:** a cue within 320 ms of another is dropped unless it ranks higher (ui < event < alert). The same id restarts. UI cues are muted while an alert loop plays.
- **Preferences** (`usePreferencesStore`, persisted; Settings → Sounds):
  - `soundsEnabled` (on) is the master switch.
  - `volume` (0.7) scales every cue.
  - `tapSounds` (off): `tap` and `toggle` stay silent unless it is on.
  - `launchSound` (on).
  - Previews (`preview: true`, used by Settings "Play sample" and the gallery) skip the tap gate and the stacking guard, but never the master switch.
- **Where sound belongs:**

| Moment | Sound |
|---|---|
| Splash (once per cold start, after the native splash) | `splash-jingle` |
| OTP verified, signing in done, PIN unlock | `success` |
| Wrong OTP or PIN, wrong pickup PIN, error toasts | `error` |
| Swipe to confirm (pay, accept) | `swipe-complete` |
| Finding a courier | `radar-ping` every 2.4 s (stops on match) |
| Courier matched | `match` |
| Courier arrived (`arrivalEffects.onArrived`) | `courier-arrived` |
| Customer coming (`arrivalEffects.onComing`) | `customer-coming` |
| Rider notifies arrival (`onArrivedNotify`) | `courier-arrived` |
| Customer coming, seen by the rider (`onCustomerComing`) | `customer-coming` |
| Customer needs time (`onCustomerNeedsTime`) | `notify` |
| Rider offer arrives | `notify` |
| Rider request countdown | `request-alert` loop, stopped on accept, decline, expiry or unmount |
| Call screen | `call-ring` loop until connected, ended or unmount |
| Chat | `message-sent` on delivery, `message-received` on reply |
| Delivered screen | `delivered` |
| Rating submitted, tip sent, wallet success (top-up, withdraw, card, plan, request), referral code copied | `success` |
| Hold to confirm | `toggle` with a success haptic |
| Switch, Sun/Moon and settings toggle rows | `toggle`, only with `tapSounds` |
| Checkbox, Radio, SegmentedControl | `tap`, only with `tapSounds` |

- **When NOT to use sound:**
  - OTP digits, keypad digits, sign-out, scrolling, list or row taps, navigation and tab changes, sheet open and close, map gestures, sliders, success toasts in general (haptic only), and decorative animation.
  - Never stack two cues for one moment. Never loop without a guaranteed stop (use `useLoopingSound`). Never add sound to a primitive's every press.

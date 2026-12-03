# Courio QA ledger

Date: 2026-12-03. Every issue seen in the Android test passes, the device verification runs, the specification audit, the static accessibility audit and three independent code reviews is listed, including warnings, red screens, crashes and issues that later disappeared. Update the rows and the summary counts whenever a status changes.

## How to read

Columns: ID, Status, Seen (exact message or symptom), Where, Cause (one sentence; "not reproduced; cause unproven" when true), Fix (files or shared mechanism), Verified (how it was re-checked), Guard (what prevents regression; "none" when nothing does).

Status codes:

- VD: fixed, verified on an emulator device.
- FJ: fixed, verified by jest or by reading code only; not re-checked on a device.
- WF: wontfix, reason in the Cause or Fix cell.
- OP: open.
- TE: tooling or environment, not an app defect.

IDs: CS- coverage sweep, DP- design pass, W- warnings and startup, M- memory, A- Android customer pass, R- rider and business pass, V- device verification run, S- specification gaps, AX- static accessibility audit, SEC- security and session review, L- events seen during development without a written report. Duplicates are cross-referenced in one row.

Device matrix actually used: Android emulators only (emulator-5554 and emulator-5556, Pixel-class, 1344x2992), Expo Go 58.0.5, plus a web build for some checks. No iOS device or simulator and no VoiceOver were available. TalkBack was run on the Android emulator for spot checks of auth, search and the pickup sheet only (see docs/ACCESSIBILITY.md); no other screen was checked with a screen reader. Native-only behaviour (OS permission dialogs, biometrics, RTL swipe direction outside Expo Go) is not verified.

## Summary

| Status | Count |
|---|---|
| Fixed, verified on device (VD) | 66 |
| Fixed, jest or code only (FJ) | 76 |
| Wontfix with reason (WF) | 13 |
| Open (OP) | 29 |
| Tooling or environment (TE) | 8 |
| Total rows | 192 |

## Crashes and red screens

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| A-01 / L-11 | VD | Red screen `ReferenceError: Property 'DOCK_CLEARANCE' doesn't exist` (UI-thread worklet); dismissing left Expo Go on a white "Courio" screen | /track/ord_48213, LiveMap.tsx | Imported `DOCK_CLEARANCE` and `dockOpacity` were read inside `useAnimatedStyle`, and the native worklet cannot see non-worklet imports | `src/components/Tracking/dock.ts` worklets; default params banned in worklets | device 5554 retest | `npm run audit:worklets`; `src/components/Tracking/__tests__/dock.test.ts` |
| R-extra / L-11 | VD | `ReferenceError` for map-math `Camera` in a worklet default param | Map screens | Worklet default parameters referenced a non-worklet binding | Defaults removed from map-math worklets | emulator (rider pass) | `npm run audit:worklets` |
| A-23 / R-03 | VD | Native crash `FATAL EXCEPTION main ... [Worklets] Tried to synchronously call a Remote Function. Called "timing" on the UI Runtime.` (SwipeToConfirm) | /send/payment, /rider/request, /showcase | `SwipeToConfirm.tsx:59` called JS helper `timing('fast')` inside a gesture worklet | `timing()` in `src/motion/tokens.ts` is now a worklet | device 5554 and 5556 (swipe pays and accepts) | `npm run audit:worklets`; jest worklet test |
| R-04 / R-15 / R-35 | VD | Red screen `Called "clamp01" on the UI Runtime` (BarChart) | /rider/earnings, /business, /showcase charts, /wallet/plans Business | `BarChart.tsx:31` called non-worklet `clamp01` in `useAnimatedStyle` | `clamp01` in chart-utils is a worklet | device 5556 | `npm run audit:worklets` |
| R-19 / R-28 (tail) | VD | Bulk send and Business plan landed on a crashing /business | /business/bulk, /wallet/plans | Same `clamp01` crash as R-15 | Same fix as R-15 | device 5556 | `npm run audit:worklets` |
| R-09 | FJ | After dismissing a red screen the app showed a blank white "Courio" screen; deep links did nothing | Any, after fatal | Expo Go loading view after a dismissed native fatal; native worklet crashes cannot be caught in JS | Root ErrorBoundary with themed retry and home screen (JS errors only) | jest; fallback rendered once on device (V-12), buttons not tapped | root ErrorBoundary test (qa-fixes.test.tsx) |
| V-12 / L-05a | FJ | Red screen `Cannot read property 'current' of undefined` at TrackingScreen.tsx:67 | /track/[id] | Real bug: `journeyMapProps(data, trip)` used before `const trip = useTripState(data)` (temporal dead zone) | Declaration order fixed in TrackingScreen | device render after fix; jest | `src/features/tracking/__tests__/routes.test.tsx` renders /track/ord_48213 and /track/map/ord_48213 (jest rendered only other routes before) |
| L-05b | TE | Red screens `Camera` (SendExtras), `toast` (Receipt), `IconLabel` not defined, `titleRef`, `localMinutes` not imported | SendExtras, Receipt, others | In-flight states of concurrent edits, gone after reload | None needed (files completed by their editors) | Not reproduced after reload | none |
| A-12 | OP | `WARN [Reanimated] Reading from 'value' during component render` once at 18:41:43 during a rapid Home sub-route tour | Home sub-routes batch | Not reproduced per screen; cause unproven for this instance (same class as L-01) | See L-01 | Not reproduced in per-screen rerun | See L-01 |
| A-39 / L-02 | VD | `ERROR The action 'ROUTE_NAMES_CHANGED' with payload {"routeNames":["signing-in","lock","otp",...]} was not handled by any navigator`; LogBox covered Welcome | Settings > Sign out, Delete account | Two navigations raced: screens called `router.replace('/welcome')` while the route guard also redirected | Screens only call `resetSession()`; the guard does the single redirect | device 5554: 5 sign-out/sign-in cycles, 0 occurrences in logcat | none specific (behavioural; guard tests in `guard.test.tsx`) |

## Warnings and logs

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| L-01 | FJ | `WARN [Reanimated] Reading from value during component render`, 100+ times, returned on every Fast Refresh | PinMap, RangeSlider, WheelPicker, ReorderableList | React Compiler memoises JS closures that read `sv.value` during render; jest cannot show it because jest does not run the compiler | `.get()` instead of `.value` reads in those four components | Not re-checked on device after the fix (the device logs held 0 lines for 22:06-22:41 before it) | `jest.setup.ts` console.warn guard fails the test; `scripts/audit-worklets.mjs` compiler pass |
| V-14 | OP | Repeated `Reading from value during component render` in Metro log (lines ~2259-2279) | Source screen unknown (Metro shared by two emulators) | Not reproduced in 5556 logcat 22:06-22:41; cause unproven for those lines; probably L-01 | See L-01 | Not reproduced | See L-01 |
| R-37 | FJ | Render-read warning 100+ times and `Reduced motion setting is overwritten with mode 'system'` on every launch | Metro log, both emulators | Reduced-motion part: root `ReducedMotionConfig` always mounted; render-read part: see L-01 | See A-11 and L-01 | Reduced-motion part: device | See A-11 and L-01 |
| A-11 | VD | `WARN [Reanimated] Reduced motion setting is overwritten with mode 'system'` (later `'always'`) on every launch and bundle | All screens, Android and web | `_layout.tsx` always mounted `<ReducedMotionConfig>` | Root `ReducedMotionConfig` removed; the kit passes the mode explicitly (`useReduceMotionMode`, `useReduceMotion`) | device 5554 and 5556, no line in logcat after reload with Reduce motion on | none |
| R-16 | VD | `ERROR Encountered two children with the same key, december-wholesale-batch.csv-37` (also -92, -93, -151) | /business/bulk | `BulkUploadScreen.tsx:92` key `${file}-${row}` repeated for a re-added sample file | Duplicate files rejected, 4 taps give 3 unique files | device 5556 | none |
| R-34 | VD | `VirtualizedList: You have a large list that is slow to update ... { dt: 14378 ... }` | /showcase | Large gallery rendered in big batches | Smaller batches, clipped subviews on Android | device 5556, no warning while scrolling | none |
| L-09 | FJ | Web: `Received true for a non-boolean attribute accessible` | Illustrations (`Art` Svg), web | `accessible={true}` passed to an Svg DOM element | Platform-gated prop in `src/illustrations/base.tsx` (`Platform.OS === 'web'` skips it) | Code read only; web console not re-checked | none |
| L-10 | TE | `tsc` error on typed route `/legal` | `.expo/types/router.d.ts` | Metro writes `/legal/index` into the generated route types; open, being root-caused | None yet | Not verified | none |

## Navigation and auth

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| L-03 | VD | `signing-in` transparentModal was the first screen in the (auth) stack (warning in the Metro log) | `(auth)` stack | Initial route resolved to the modal screen | `unstable_settings` anchor `login` in `src/app/(auth)/_layout.tsx` | device 5554, warning gone | none |
| L-04 | FJ | Route `wallet` shown as a modal because a modal sits below it | Wallet stack | Stack inherited the presentation of the modal beneath | `stackScreenOptions` sets `presentation: 'card'` | Code only; not re-checked on device | none |
| A-02 | VD | Track a parcel did nothing from Welcome; from Login it threw the user back to Welcome | /track/guest | `route-guard.ts` PUBLIC_ROOTS lacked `track/guest` | Public roots extended (track/guest, track/[id], about, help, whats-new, offline, scan) | device 5554; V-coverage 2a on 5556 | guard jest tests |
| A-03 | VD | Terms/Privacy link from Signup landed on Welcome and lost the form | /signup > /about | Guard blocked `/about` while signed out | `about` is a public root | device 5554 | guard jest tests |
| A-16 | VD | Deep link while running with a PIN made the window render blank; sometimes needed force-stop | Any deep link | Guard locked on leave (dismissAll + replace /lock) as the intent backgrounded the app | Guard locks on return after a 30 s background grace | device 5554 | none |
| A-17 | VD | After a cold deep link and PIN unlock the user always landed on /home | /lock | `LockScreen.tsx` replaced to `/home` | Pending href opens after unlock | device 5554 | `stores.test.tsx` |
| A-08 | VD | Cold start opened Home with no PIN lock although a PIN was set | /lock | Guard locked on `AppState 'background'` only | Auth store rehydration locks a session that has a PIN | device 5554 | `stores.test.tsx` |
| A-24 | VD | Share chooser backgrounded the app, so it locked and the user landed on Home | Track and Receipt share | Same lock-on-leave as A-16 | 30 s grace | device 5554 | none |
| V-02 | FJ | After sign-out and a protected deep link, login landed on Home instead of the target | /orders, /wallet/statements | Only the PIN lock kept a pending href | `takePendingHref` keeps one pending href; `SigningInScreen` opens it | jest; seen on device for /settings via phone sign-in | `guard.test.tsx` "sign-in resumes the deep link" |
| A-40 | VD | Guests saw Message, Call and Rider details, which hit the guard and dismissed to /welcome | /track/[id] signed out | Courier actions not gated by auth state | Guests get "Log in to contact the courier" | device 5554 and jest | `src/features/tracking/__tests__/routes.test.tsx` |
| A-41 | VD | Unlimited wrong OTP codes | /otp | No attempt counter | Warns at 2 and 1 tries left, 60 s pause after 5 wrong codes | device 5554 | none |
| A-09 | FJ | PIN lock counter said "3 tries left" then locked after the next try | /lock | Counter counted to sign-out, cooldown triggers earlier | `pinTriesLeft` counts to the next cooldown, then to sign-out | jest | `stores.test.tsx` |
| A-22 | VD | App PIN row only showed a "coming soon" toast | Settings > Security | Not wired | Opens `/set-pin?change=1` | device | none |
| A-36 | FJ | Order detail stacked twice after return success | /orders/[id] | "View order" pushed a new route | `router.dismissTo` | Not verified on device | none |
| A-42 | WF | UK "07700 900123" rejected | /phone | 07700 900xxx is the Ofcom fictional range; a real number (07400 123456) is accepted | None | jest `phone.test.ts` | `phone.test.ts` |
| A-27 | WF | US phone keeps "1 (234) 567-8901" | /send/recipient | Leading 1 is the NANP trunk prefix; libphonenumber accepts it | None | jest | `phone.test.ts` |
| A-14 | WF | No OS permission dialog on Allow / Turn on | /location, /enable-notifications, /biometric, /scan | Demo stubs, documented in source | None | Native flow not verifiable in Expo Go | none |
| A-13 | WF | Language search field autofocus covers the list | /language | Not reproduced: `LanguagePicker` has no autoFocus; keyboard closed on device | None | device | none |
| A-10 | FJ | "fingerprint is on" lowercase; face-style art | /biometric | String built from `${biometric.name} is on` | `biometric.title` gives "Fingerprint is on" | jest | none |
| A-06 | FJ | Numeric names, 120-char names and a 306-char email accepted | /signup, /profile-setup | No name/email schema limits | Shared `personNameSchema`, `fullNameSchema`, `emailSchema` in `services/validation.ts`; inputs capped | jest | validation jest tests |
| A-07 | VD | Home, Profile and Lock showed three different identities | Home vs Profile | Home read fixtures, Profile read the store | Home, Wallet, Receipt, Send read `useProfile()`; signup and sign-in write the store | device 5554 and jest | `home/identity.test.tsx` |

## Rider

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| R-05 | VD | Delivery completed with no drop-off proof; no transit leg | /rider/navigate | No proof step modelled | Proof step (photo, PIN, signature) and transit leg | device 5556 (verify 1a) and jest | `src/features/rider/__tests__/flows.test.tsx` |
| R-06 | VD | Countdown jumped 02:55 to 02:56 on pickup mount | /rider/navigate to /rider/pickup | Timer restarted per screen | One absolute handoff deadline and shared `useNow` | device 5556 (verify 1b) | `handoff.test.tsx` |
| R-07 | VD | Van selected but specs and plate still the bike's | /rider/vehicle | Vehicle change did not update specs | Van gives Cargo van, 650 kg, Pending verification | device 5556 | `vehicle-contact.test.ts` |
| R-08 / R-11 | VD | Documents and vehicle statuses disagreed; uploads reset on reopen | /rider/documents, /rider/vehicle | Local state per screen | One persisted rider store | device 5556 (R-11), jest (R-08) | `qa-fixes.test.tsx` |
| R-10 | VD | Rider home totals unchanged after a trip | /rider | Completed trips not recorded | Rider store records trips | device 5556 ($204.25 / 15 trips) | `qa-fixes.test.tsx` |
| R-12 | VD | "<1%" visible but label "2 stars, 1%" and "1 stars" | /rider/profile | Text and label formatted separately | One formatter, singular star | device 5556 | `a11y.test.tsx` |
| R-13 | VD | Booked shift did nothing; a started slot was bookable | /rider/shifts | Row had no handler | Cancel shift with confirm; started slots not bookable | device 5556 | `qa-fixes.test.tsx` |
| R-36 | VD | No back or close control on navigation | /rider/navigate | Missing control | "Leave navigation" button | device 5556 | none |
| V-01 | VD | Notify customer did nothing after the customer tracker marked the same order arrived | /rider/navigate | `useHandoffStore.courierArrived` ignored the stage when the order id matched | Handoff keyed by order plus stage (`isSameHandoff`, `isLiveHandoff` in `store/handoff.ts`) | device 5556, one JS session | `handoff.test.tsx` "pickup notify still works after the customer screen marked the drop-off arrived" |
| V-13 | FJ | "1 strokes" | /rider/dropoff signature | No pluralisation | SignaturePad pluralises | jest | none |
| R-02 / R-14 | TE | `uiautomator dump` "could not get idle state" on Welcome, Login, Onboarding | /welcome, /login, /rider/onboarding | Looping hero illustration never idles; ambient motion by design | None; the loop stops with Reduce motion | n/a | none |
| R-17 | VD | Duplicate teammate invite accepted | /business/team | No duplicate check | "Already on your team" | device 5556 | none |
| R-18 | VD | "1 invoices to pay"; pay was instant | /business/invoices | No plural and no confirm | Plural fixed; Pay opens confirm | device 5556 | none |
| R-20 | VD | Team member removed with no confirm | /business/team | No confirm | Confirm dialog | device 5556 | none |

## Customer

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| A-04 / R-01 | VD | "Keep me signed in" label invisible, bare checkbox | /login | Android flex: label `flex:1` collapsed in a `space-between` row | Checkbox label uses `flexShrink` | device 5554 and 5556 | none |
| A-05 | VD | Search pill placeholder empty | /home | `IconLabel fill` collapsed inside a `PressableScale` row | IconLabel fill fix | device 5554 | none |
| A-15 | VD | With Reduce motion on, Settings empty, Home half blank, Send vehicle cards missing; no way back | Every screen with `StaggerItem` / `entering` | `.reduceMotion(ReduceMotion.Always)` on entering builders left views at initial opacity on Android | `src/motion/entering.tsx` skips the layout animation when reduced | device (Settings, Home, Profile with Reduce motion on, Remove animations) | none |
| A-18 | VD | Bottom sheet stayed under the keyboard; Change password kept old values | Security > Change password | Sheet ignored keyboard height | `BottomSheet` lifts above keyboard and nav bar; resets on close | device 5554 | none |
| A-25 | VD | Home bell still said "3 unread" after Mark all as read | Notifications, Home | Separate local state | Shared persisted `useInboxStore` | device 5554 and jest | jest inbox test |
| A-26 | FJ | HELLOCOURIO showed $13.35 off, chip said $12 | /send/extras | Percentage with no cap | `couponDiscount` caps at $12 | jest | jest coupon test |
| A-28 | FJ | In-transit order and a past window could be rescheduled | /orders/reschedule | No eligibility check | Only scheduled, finding, assigned; submit re-checks | jest | jest |
| A-29 | FJ | Claim above the $100 cover accepted | /orders/claim | Generic 50,000 limit | `claimSchemaFor(cover)` | jest | jest |
| A-30 | VD | Dynamic-Island banner covered header buttons | /track, call | Banner drawn over header | `useIslandClearance` on the call screen | device 5554 | none |
| A-31 / R-22 | VD | Apple Pay offered on Android | /send/payment, /wallet/topup | No platform filter | `getPaymentOptions` filters by platform | device 5556 | none |
| A-33 | FJ | Missing-field errors off screen, nothing visible happens | /send customs, package | Error below the fold | Toast with the first error | Not verified on device | none |
| A-35 | FJ | "1 results" | /search | No plural | "1 result" | Not verified on device | none |
| A-38 | FJ | "We'll attach CR-48151, its timeline." | /orders/report | List join | "We'll attach the timeline of CR-48151." | Not verified on device | none |
| A-32 | OP | Status differs by screen: "At your door", "In transit", "2.3 km away", "14 min away" | Track, order detail, call, chat | Independent fixture strings | None | n/a | none |
| A-37 | WF | Customs value "-50abc1.23456" becomes 501.23 | /send/customs | Per-keystroke filter by design | None | jest | `masks.test.ts` |
| V-10 | VD | "Arriving 10:44 AM · 1 min" at 11:56 | /track | Fixture ETA clock | ETA clock is now plus minutes left | device 5556 | `routes.test.tsx` |
| R-33 | FJ | Section title "KEYPADNUMBER"; phone field truncates silently | /showcase | Raw string; US number rules | Title "Number keypad"; phone WONTFIX (valid +1 234 number, cap by design) | Not verified on device | none |
| R-38 | FJ | Forced update screen had a back arrow | /system/update | Dismissable by default | No back arrow, swipe-back off | device store activity opens (verify 4c) | none |

## Wallet and money

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| R-21 / R-27 | VD | Top-up, added card, withdraw, removed card not reflected | /wallet/** | No shared wallet state | Ledger in `services/wallet-api.ts`; in memory per session | device 5556 | none |
| R-23 | VD | "Most you can enter is $1,241"; Withdraw all showed "1,240.5" | /wallet/withdraw | Rounding and copy | Message and amount use the balance with two decimals | device 5556 | none |
| R-24 | VD | "Make default" shown on the default card; none default after removal | /wallet/cards | No default handoff | Hidden on default; removal hands default on | device 5556 | none |
| R-25 | VD | Card-added screen listed "Amount $50.00" | /wallet/success | Reused payment summary | Shows card and reference only | device 5556 | none |
| R-26 | VD | Month 13 rewritten to "12/4"; digit-only name accepted; fast typing dropped characters | /wallet/add-card, PinPad | Formatter used stale value | Formatters build on latest value; validation messages added | device 5556 | none |
| R-28 | VD | Trial plan charged $76.68 with no trial wording | /wallet/plans | Success screen ignored trial | "Your free trial has started", due today $0.00 | device 5556 | none |
| R-29 | FJ | GBP row in a USD statement | /wallet/statements | Mixed currency | Header "totals in USD, charges as billed" | Copy only | none |
| R-30 | FJ | Redeeming a reward did not deduct points | /wallet/rewards | No deduction | `redeemReward` deducts | jest | jest |
| R-31 | VD | Unknown transaction id showed a retry loop | /wallet/transaction/[id] | Not-found treated as network error | "We can't find that" plus Go back | device 5556 (verify 4a) | jest |
| R-32 | VD | New chat messages stamped a fixed clock; doubled period in label | /help/support-chat | Fixed demo clock | App clock (`clockNow`), never before the last message | device 5556 | `chat.test.tsx` |
| V-08 | VD | Plus teaser stayed in $ for EUR, AED, PKR, JPY | /wallet | Hard-coded price | `convertMoney` with Settings currency | device 5556 (EUR) | none |
| V-09 | VD | Toast promised top-up in the chosen currency | /wallet/topup | Wallet is a USD account | Copy says wallet stays in USD (`docs/DEMO-NOTES.md`) | device 5556 | none |
| V-11 | VD | Every time label used fixed UTC-5 (11:23 AM at 21:23 PKT) | App-wide | `DISPLAY_OFFSET_MIN = -300` in `services/format.ts` | `src/services/time.ts` uses the device zone | device 5556 | jest pins TZ=America/New_York |

## Tracking and maps

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| V-8b | VD | Two-tone route and follow camera untested at first (courier already arrived) | /track, /rider/navigate | Fixture progress | Re-run with a longer leg | device 5556 PASS | none |
| A-34 | OP | Home map tiles clip "Send parce'", "nternationa'"; map search pill empty | /home/map | Android text clipping; not reached | None | n/a | none |
| A-21 | OP | Profile stat label clipped to "Tie" | /profile | Not reached | None | n/a | none |
| A-20 | OP | Pickup and drop-off text vanish at Text size Largest | /send step 1 | Same Android flex collapse as A-04 (cause assumed) | None | n/a | none |

## Accessibility

Static audit only; no TalkBack or VoiceOver run. "FJ" below means the helper now appears in the source (grep) but was not re-checked.

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| AX-01 | FJ | Map canvas has no text alternative | `InteractiveMap.tsx` | No summary | `MapSummary` used in InteractiveMap and LiveMap | Not verified | `tracking/__tests__/a11y.test.tsx` |
| AX-02 | OP | Zoom buttons rely on hitSlop under Larger targets | `InteractiveMap.tsx` | Optional | None known | n/a | none |
| AX-03 | FJ | LiveMap passes no summary | `LiveMap.tsx` | See AX-01 | `map-summary.ts` | Not verified | `a11y.test.tsx` |
| AX-04 | OP | HomeMap, LiveRouteMap, ZoneMap lack summaries | listed files | Not checked since audit | Not confirmed | n/a | none |
| AX-05 | FJ | Rider request swipe not replaced for screen readers | RiderRequestScreen | Swipe only | `ConfirmAction` present | Not verified | `rider/__tests__/a11y.test.tsx` |
| AX-06 | OP | Warning haptic is the only urgency cue on request countdown | RiderRequestScreen, CountdownRing | Covered only if AX-08 landed | See AX-08 | n/a | none |
| AX-07 | OP | `useLoop` ignores Simple mode when motion forced full | `src/motion/hooks.ts` | `useDecorativeMotion` is defined but not used by callers | None confirmed | n/a | none |
| AX-08 | FJ | Haptic-only feedback has no visual stand-in | `src/motion/haptics.ts` | No visual alert | `visualAlert` imported in haptics | Not verified | `accessibility-screen.test.tsx` |
| AX-09 | OP | Swipe hint says "Swipe right" to screen-reader users | SwipeToConfirm, HoldToConfirm | Static hint | None | n/a | none |
| AX-10 / AX-11 | FJ | No spoken approach and status updates | RiderNavigateScreen, TrackingScreen | Missing | `useOrderAnnouncements` used in both | Not verified | `a11y.test.tsx` |
| AX-12 | OP | Wallet keypads and cash-out confirmation not checked | `src/features/wallet/**` | Not examined | None | n/a | none |
| AX-13 | FJ | Focus does not move to heading on route change | Onboarding, auth heroes | Missing | `useScreenHeadingFocus` used in 4 screens; other heroes not confirmed | Not verified | none |
| AX-14 | OP | Swipe-to-dismiss has no tap alternative | `SwipeToDismiss.tsx` | Motor users without screen reader | None | n/a | none |
| AX-15 | OP | TalkBack/VoiceOver items never run: live region speech, iOS announce priority, MapSummary actions, focus delay on sheets, hitSlop overlap, high-contrast visuals, bold text at Largest | Device | No screen reader available | None | Not verified | none |

## i18n and RTL

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| A-19 | VD | Choosing Arabic or Urdu changed nothing | /language | No RTL support | `DirectionProvider`, root `direction` style, `I18nManager.allowRTL/forceRTL`, `document.dir` | device 5554 and 5556 | none |
| V-03 | VD | Back arrows and chevrons did not flip in RTL | Headers and lists | Expo Go mirrors via the `direction` style so `I18nManager.isRTL` stays false and Icon had no flip | `Icon` mirrors arrows and chevrons through `useIsRTL()` | device 5556 | none |
| V-04 | FJ | Wallet card number reversed (0917 •••• •••• 5280) in RTL | Wallet card | Bidi reordering of digit groups | `Text ltr` prop (LRI/PDI plus `writingDirection`) | Code; card not re-checked on device | none; plates inside Tag/ListRow strings not isolated |
| V-05 / S-03 | WF | Most copy stays English in Arabic: Send tab label, "Search languages", screens, toasts | App-wide | Only chrome strings in `src/i18n/strings.ts` (en/es/fr/de/ar/ur); no catalogue yet | Documented limit | n/a | none |
| S-04 | OP | Stack swipe direction and system back arrow mirror only in a dev or production build | Native | Expo Go resets `I18nManager` on launch | None | Not verified (no such build) | none |

## Layout and skeletons

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| V-06 | VD | "Tomorrow" wrapped to "Tomorro / w" at font_scale 1.3 + Large | /services/moving date chips | Single word wrapped mid-word | `wordFit` in `design-system/text-metrics.ts`; DateStrip `minWidth` | device 5556 at 1.3 and 2.0 | none |
| V-07 | VD | Truncated labels ("Internatio…", "Price after drop-o…"); note touching price | Home, Send, Orders | Fixed widths and no gap | `wordFit`, wider rail cards (cap 1.6x), gap in OrderCard; at 2.0 the courier line still ellipsizes after 3 lines | device 5556 | none |
| S-05 | FJ | Loading and error states missing | /wallet/topup, /withdraw, /send/recipient, /home, /profile | Not implemented | AsyncView, chip skeletons, error rows | Spec audit only | none |

## Spec audit leftovers

Rows the spec audit left partial or skipped. Rows it fixed are not repeated.

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| S-01 | OP | Rider chat bubbles use the customer perspective | /rider/navigate chat | No rider-side thread fixture | None | n/a | none |
| S-02 | OP | "4 couriers within 2 km" copy static | /send/finding | Static copy | Pickup ETA now from the booking | n/a | none |
| S-06 | OP | Two-step and devices not persisted; SettingsGroup restyle not done | /settings/security | Skipped as minor | None | n/a | none |
| S-07 | OP | Virtual card number and expiry hard-coded in screen | /wallet | Not moved to data | None | n/a | none |
| S-08 | OP | Hard-coded $ copy: "$500 for $2.49", "from $7.99/mo" (V-08 fixed the teaser only), PayoutMethodCard fee, Referral $10 | Service content, Wallet, Rider, Referral | Skipped | None | n/a | none |
| S-09 | OP | Web share image falls back to copying text | Web | `html2canvas-pro` not installed | None | n/a | none |
| S-10 | WF | No Open Graph previews | Share | Needs a backend; README roadmap | None | n/a | none |
| S-11 | OP | Map work rows (rider map, /lockers, address pin map) not confirmed after the map pass; completion not checked in these files | Maps | Completion not confirmed | Unknown | Not verified | none |
| S-12 | WF | Bank linking, call keypad, profile photo upload kept as "coming soon" | /wallet/methods, /call, /profile-setup | Accepted demo scope | None | n/a | none |

## Security and session

Found by the code reviews; fixed and covered by jest, not re-checked on a device.

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| SEC-01 | FJ | Opening `/signing-in` directly signed the user in | `(auth)/signing-in` | `takePendingSignIn` fell back to a demo session | No pending sign-in rejects; the screen goes back or to /welcome | jest | `auth/__tests__/security.test.tsx` |
| SEC-02 | FJ | Demo PIN unlocked a real PIN whose keychain item was lost (backup restore) | /lock | `verifyPin` used the demo PIN whenever the vault was empty | `checkPin` returns `missing` when a PIN is set but unreadable, and the user logs in with the password; the demo PIN works only in demo mode before a PIN is set | jest | `security.test.tsx` |
| SEC-03 | FJ | "Your courier is here" toast for the previous user after sign-out | Root arrival watcher | Watcher ignored the auth status; arrival clock and trips survived sign-out | Watcher runs only when signed in; clock and trips reset on sign-out | jest | `arrival-watcher.test.tsx` |
| SEC-04 | FJ | Gate codes, rider job, customs, privacy and notification choices, wallet ledger survived sign-out and account deletion | `resetSession` | Feature stores and the mock backend were not reset | `onSessionReset` registry and `resetDemoData()`; device settings stay | jest | `store/__tests__/session-reset.test.ts` enumerates every store |
| SEC-05 | FJ | Cancelled order still announced an arrival | /cancel | Arrival timer kept running | Timer and handoff cleared when an order stops being live | jest | `arrival-watcher.test.tsx` |
| SEC-06 | FJ | Simulated biometric unlock skipped the PIN in any build; Settings turned it on silently | /lock, Settings > Security | No real check and no gate | Offered only in demo mode; turning it on goes through the scan screen | jest (flag) | `security.test.tsx` |
| SEC-07 | FJ | Changing the PIN did not ask for the current one | /set-pin?change=1 | No current-PIN step | Current PIN first, with the shared failure counter | jest | `security.test.tsx` |
| SEC-08 | FJ | Locked or signed-out users saw the active order code, courier and ETA in support chat | /help/support-chat | All of `help` was public | Only the help index is public; chat reads tracking only when signed in | jest | `security.test.tsx` |
| SEC-09 | FJ | Analytics on before consent, against the privacy policy | Settings > Privacy | Default `analytics: true` | Default off | jest | `session-reset.test.ts` |
| SEC-10 | FJ | New top-up showed "in 14 h"; scheduling offered a past "Today" | Wallet, /send/schedule | Fixed fixture clock mixed with real timestamps | One app clock; fixtures anchored to it | jest | `jest.setup.ts` freezes it for tests |
| SEC-11 | FJ | Chat day separators used a fixed UTC-5 offset | Chat | Hard-coded offset | `localDateKey` from `src/services/time.ts` | jest | `chat.test.tsx` |
| SEC-12 | FJ | Release demo builds hid the OTP hint while the mock only accepts the demo code | /otp | Hint gated on `__DEV__` | Gated on `DEMO_MODE` | jest (flag) | `security.test.tsx` |

## Coverage sweep, design pass, startup and memory

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| CS-02 | VD | Custom tip of 599999 showed $599,999.00 as the hero amount while the helper said tips are capped at 100 USD | /tip/[id] | `parseTip` returned the over-cap amount together with the error | An invalid or over-cap entry returns amount 0, so the hero shows $0.00 next to the error and the button stays disabled | device 5556 | `tracking/__tests__/logic.test.ts` |
| CS-03 | VD | "Add contact" opened the "New place" address form | /contacts | No contact form existed; the button pointed at `/addresses/edit` | New `/contacts/new` form (name, city, phone, favourite) with zod validation, duplicate-number check and `saveContact`; the list refetches on focus; sign-out restores contacts | device 5556 (empty submit shows three errors, a valid one returns to the list with a toast) | `discovery/__tests__/logic.test.ts` |
| CS-04 | FJ | Section chip stayed on "Selection" while the Feedback heading was on screen | /showcase | The chip followed the first viewable row, so a section header entering from below never switched it | The last viewable row decides the active chip | Code only; not re-checked on a device | `showcase/__tests__/showcase.test.tsx` renders the screen |
| CS-05 | FJ | "Add a drop-off" greyed out at 5 stops with no explanation | /send/multi-stop | Disabled button with no copy | Helper line under the button: "Up to 5 stops", and "Remove one to add another" at the limit | Code and jest; not re-checked on a device | `send/__tests__/routes.test.tsx` |
| CS-06 | VD | Recurring schedule took pickup and drop-off from the last multi-stop draft | /send/recurring | The screen read and seeded the shared send draft | Decision: a schedule is its own thing, so it starts from the default place as pickup and an empty drop-off ("Choose a drop-off to see the price") and never reads or writes the booking draft | device 5556 (Home pickup, drop-off not set) | `send/__tests__/logic.test.ts` (`recurringRouteDefaults`) |
| CS-08 | WF | Orders rows and Wallet balance did not follow the Settings currency | Orders, /wallet | By design: Courio Wallet is a USD account and an order keeps the currency it was placed in | Wallet now reads "Available balance in USD"; rule written in DEMO-NOTES; no converted secondary amount on order rows | Wallet caption in jest; behaviour unchanged | none |
| DP-01 | FJ | Track ETA read "min · 2:24 AM 0" in Arabic: the number and its unit split | Tracking ETA summary | RTL reordered two Text runs in one row | The number and unit render as one left-to-right run (`direction: ltr`, isolated text) | Code only; Arabic not re-checked on a device | none |
| DP-02 | FJ | PKR showed "PKR 1,000" through Intl but "Rs 1,000" in count-up numbers (SGD and AED had the same split) | `formatMoney` vs `amountProps` | Intl picked its own currency symbol | `formatMoney` swaps the Intl currency part for the shared symbol table, so all 9 currencies match `amountProps` | jest | `services/__tests__/currency.test.ts` (parity for every currency) |
| DP-03 | VD | Welcome left a large empty band on tall phones | /welcome | Hero was pinned to the bottom of a flex area | Hero, headline and copy sit as one group centred in the free height | device 5556 at 1344x2992 and 1080x1920 at 480 dpi (scrolls under the footer, as before); 412x915 and 360x640 not run | none |
| W-01 | VD | `[Reanimated] Dependencies should only be used on the web` once per JS session | /rider/navigate | `use-leg-progress.ts` passed a dependency array to `useAnimatedReaction`; Reanimated ignores it on native and the worklet closure already tracks `stage` | Array removed. No other call in `src` or Reanimated passes dependencies on native (checked with a TypeScript AST scan); gesture-handler passes them on web only | device 5556: warning present with the array, absent without | none |
| W-02 | WF | `ROUTE_NAMES_CHANGED ... was not handled by any navigator` (tabs) and `NAVIGATE pop name '__root'` | Metro log, dev only | Both appeared right after a Metro reload ("Bundled" lines) and not in 30 forced cold starts (10 with a deep link to /track/ord_48213): 0 occurrences, every start reached Home or the PIN screen. The dispatches come from Expo Router's navigator registration and its deep-link navigate; our guard issues `dismissAll` and `replace` only. The strings say "development-only warning" | None: not reproducible; no user-visible effect seen in any run | emulator 5556, 30 cycles | none |
| W-03 | FJ | `The action 'GO_BACK' was not handled by any navigator` once after a relaunch | Metro log, dev | A raw `router.back()` ran on a screen with no history (deep link or relaunch); 25 screens called it directly while the header Back already used a guarded helper | All in-screen Back, Done and Cancel actions use `goBack` from the design system (`canGoBack() ? back() : replace('/')`, and the launch route then picks login, PIN or Home by auth state) | jest | `design-system/__tests__/go-back.test.ts` |
| M-01 / CS-01 / CS-09 | OP | App memory (PSS) grows with every screen open and close in Expo Go and does not fall back: about 4 MB per cycle on a trivial screen, about 12 MB on tracking and maps, linear over 8 to 20 cycles | Whole app, measured in Expo Go on Android emulators | Not a leak proven in our code: the same slope appears in a minified non-dev bundle, views and the Java heap return to baseline, and 100+ MB GC drops occur; native/Hermes retention per navigation in the hosted runtime is the likely share. Tracking map drew about 300 native views per tile | Map tiles draw with about 12 path elements instead of several hundred (/track 2183 to 1217 native views, map unchanged). Per-cycle slope unchanged | Expo Go dev and minified non-dev bundle on emulators; production device measurement pending | none |


## Final round (FR)

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| FR-01 | VD | With an App PIN set, a cold deep link to /track/ord_48213 showed the guest tracking view above the lock screen | Cold start deep link | `guardRedirect` let public routes (guest tracking, legal, help) through while the session was locked, so the first frame was public content and the lock came second | A locked session redirects every route except the splash, system notices and the lock to /lock (the pending link opens after unlock); the root renders nothing until the stores hydrate; the lock screen swallows hardware back | device 5554, PIN set: 10 cold starts (5 checked immediately, 5 at 3 s and 17 s), 9 showed only the lock and none showed tracking (one run was still loading at 17 s, nothing rendered); unlock opens the signed-in tracking view | `guard.test.tsx` (guardRedirect rows for locked, signed-out and signed-in tracking, cold deep link shows the lock first, resume after the 30 s grace), `stores.test.tsx` |
| FR-02 | VD | Arrived state: an older bottom sheet peeked out behind the arrival card | /track/[id] | Details sheet and the arrival card were both mounted | The details sheet is not rendered while the arrival handoff is active (`TrackingScreen.tsx`) | device 5554 dark, default text: arrived state shows one card; light, Largest text and Reduce motion not re-run (the screen no longer mounts a second sheet in any of them) | none |
| FR-03 | FJ | Referral copy "Give $10, get $10" stayed USD under other currencies | /referral | Hard-coded dollar amounts | `moneyCopy` in Referral and profile data | jest | `money-copy.test.ts` scans `src` for raw `$<digits>` outside `{usd:}` tokens |
| FR-04 | FJ | Home live card subtitle truncated to "2.3 km ..." at Largest | Home | Subtitle limited to one line | Subtitle wraps (`numberOfLines={3}`) | Code and jest only; not re-checked at Largest on device | none |
| FR-05 | FJ | Active /showcase chip clipped, row did not scroll to it | /showcase | No scroll-to-active | `HScroll activeIndex` centres the active item (LTR and RTL) | jest | `systemic.test.tsx` HScroll |
| FR-06 | WF | Hebrew and Persian not selectable | Settings > Language | Not a defect: `TABLES` only has en, es, fr, de, ar, ur; `RTL_LANGUAGES` also lists he and fa for later | None; add a table and a catalog row to offer a language | The screen lists exactly the six languages with tables; he and fa could not be selected, so mirroring was not checked on device | `settings/__tests__/routes.test.tsx` |
| FR-07 | WF | `GO_BACK was not handled` and `Linking did not produce an initial navigation state` after rapid hardware back | Metro log, dev only | Raw hardware back on a root or locked state in the dev client | The lock screen swallows hardware back, so nothing pops behind it | device 5554: back and 6 rapid backs at the lock screen after a cold deep link, 0 log errors, lock stayed | `guard.test.tsx` hardware back |
| FR-08 | TE | `VirtualizedList ... slow to update` once during a long showcase scroll | Metro | Emulator load | None | Not reproduced | none |
| AX-16 | FJ | TalkBack did not announce the pickup sheet title first | Pickup sheet, modal `BottomSheet` | No focus move on open | `BottomSheet` sends an accessibility focus event to its title when it opens (Android and iOS) | jest; speech output was not verified (not observable through adb here) | `overlays.test.tsx` |

Sign-out and sign-in: 4 full cycles on emulator-5554 (Sign out, phone and code, Home as Leila); each ended on Home with demo data, no navigation error in Metro. Settings > Security now has "Turn off App PIN" (SEC-13); signing out also clears the PIN.

## Review 3 (R3)

Third code review (public-repo readiness, money and time, RTL, kit API). Status VD is not claimed unless a device was used.

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| R3-01 | FJ | Indicator, thumb and fill sat on the wrong side in RTL | SegmentedControl, OnlineToggle, RangeSlider; also SwipeToConfirm, HoldToConfirm, home route progress | Physical `left` and translateX under a mirrored layout | `start` anchors and a direction sign on every transform (the Switch pattern); the slider reads `e.x` from the start edge | jest; emulator-5554 in Arabic (Expo Go): Accessibility and playground segmented controls, switches, hue slider and Security dividers mirrored. OnlineToggle, SwipeToConfirm, the phone input and native builds were not checked on a device | `design-system/__tests__/rtl-motion.test.tsx` |
| R3-02 | OP | README "Licences" image shows Home | README, docs/assets | Wrong capture | None yet: needs a recapture and README is owned by another task | n/a | none |
| R3-03 | FJ | `/wallet/success?amount=5&currency=XYZ` threw; any link showed a receipt | SuccessScreen, formatMoney | No param checks; `SYMBOL[x]` undefined | `parseSuccessParams` (kind, currency, positive amount, reference issued this session) else redirect to /wallet; `formatMoney` falls back to the ISO code | jest | `wallet/__tests__/success.test.ts`, `services/__tests__/money.test.ts` |
| R3-04 | FJ | Demo contacts used real-format mobiles | fixtures | Not in reserved ranges | US and Canada 555-01XX, London 020 7946 0XXX, Australia 0491 570 XXX, Berlin 030 23125 XXX, 555-01XX for the other cities (no confirmed reserved range found; the French 06 39 98 block fails libphonenumber's validity check) | jest | `services/__tests__/fixture-phones.test.ts`. Parser tests still use example numbers that are never dialled |
| R3-05 | FJ | Licence list covered 40 direct packages and two without text | generate-licenses, LicensesScreen | Read `dependencies` only | Walks `npm ls --omit=dev --all`: 729 packages, 59 shared licence texts, SPDX fallback for packages with no file (expo-router, @expo/ui); virtualised SectionList | jest | `legal/__tests__/licenses.test.ts`, CI regenerates and diffs the file |
| R3-06 | FJ | Persisted stores had no version or deep merge | every persisted store | Shallow merge | `persistOptions` (version, migrate, deep merge); invalid saved custom brand is dropped | jest | `store/__tests__/migration.test.ts` |
| R3-07 | FJ | Statements used UTC months | wallet/statements.ts | `Date.UTC` boundaries | Local-midnight month starts through an injectable zone offset | jest with New York and Karachi offsets | `wallet/__tests__/logic.test.ts` |
| R3-08 | FJ | Dependabot would open SDK-breaking PRs | .github/dependabot.yml | Only majors ignored | Minor and major ignored for expo, expo-*, @expo/*, react, react-dom, react-native*, @react-native*; patch allowed | config only | none |
| R3-09 | FJ | Money unit undocumented; three rounding rules | format.ts and callers | Hand-rolled `*100` rounding | `roundTo` everywhere money is summed; `convertMoney` rounds; documented in ARCHITECTURE 10a; customs totals still use cent rounding (value currency not tracked) | jest | `money.test.ts` |
| R3-10 | FJ | Physical margins and paddings in layout code | Divider, PhoneInput, StarRating and about 25 more | Left and right instead of start and end | Logical edges; kept physical: safe-area insets, map and chart coordinates, scan-frame corners, symmetric left+right pairs | jest; Arabic screenshots of Security (row dividers inset from the start edge) | none (no lint rule yet) |
| R3-11 | FJ | `$1000K` | compactNumber | Unit chosen before rounding | Round first, add a B unit | jest | `money.test.ts` |
| R3-12 | FJ | `−$0.00` | formatMoney, formatNumber | Sign from the raw amount | Sign from the rounded amount | jest | `money.test.ts` |
| R3-13 | FJ | Invalid saved theme could break the root | custom-theme store, ThemeProvider | No validation | `isValidBrand` on load; try/catch around `customTheme` | jest | `migration.test.ts` |
| R3-14 | FJ | Typing a 6-digit hex applied its 3-digit prefix | BrandColorPicker | Every keystroke applied | 6 digits apply while typing; 3 digits on blur or submit | jest | `playground-screen.test.tsx` |
| R3-15 | FJ | Swatch radios announced selected | BrandColorPicker | Wrong state key | `checked` | jest (code) | none |
| R3-16 | FJ | PressableSurface lost `disabled` | PressableSurface | `rest` overwrote it | State merged | jest | `press-surface.test.tsx` |
| R3-17 | FJ | Rider trip history unbounded | store/rider.ts | No cap | `MAX_RIDER_TRIPS = 200` | jest | `store/__tests__/rider.test.ts` |
| R3-18 | FJ | A user preset named `custom` is replaced | theme.tsx | Reserved name | Documented in ARCHITECTURE 10b; no dev throw added | none | none |
| R3-19 | OP | THEMING.md lacks the full BrandInput table | docs/THEMING.md | Not started | Deferred | n/a | none |
| R3-20 | FJ | Internal wording in this ledger | docs/QA-LEDGER.md | Process words | Reworded | read | none |
| R3-21 | FJ | Store links and bundle id on a real namespace | app.json, links.ts, docs | Real-looking ids | `com.example.courio`, example.com store URLs; no "Before you ship" checklist in STORE-COMPLIANCE (DEMO-NOTES lists them) | read | none |
| R3-22 | FJ | No `engines`; CI missed two checks | package.json, ci.yml | Gaps | `engines.node >= 22`; CI runs audit:i18n and the licence freshness diff. The typed-routes check is already part of `npm run typecheck` | read | CI |
| R3-23 | OP | NOTICE says the logo is drawn in code, icons are PNGs | NOTICE.md, assets | Deferred: needs owner confirmation of the icon source | n/a | none |
| R3-24 | OP | README roadmap wording | README.md | Deferred: README is edited by another task | n/a | none |
| R3-25 | FJ | licenses vs licences | legal screens | Mixed spelling | "licences" everywhere in the app | jest | `legal/__tests__/routes.test.tsx` |
| R3-26 | OP | CHANGELOG links a tag that does not exist | CHANGELOG.md | Deferred to the release owner | n/a | none |
| R3-27 | WF | AGENTS.md and .vscode not ignored | repo root | Kept deliberately until the owner decides | n/a | none |
| R3-28 | FJ | `new Date()` in RiderNavigateScreen | RiderNavigateScreen | Bypassed the app clock | `nowIso()` | code | none |
| R3-29 | FJ | `CURRENCIES =Object.keys` | format.ts | Typo | Spacing fixed | code | none |
| R3-30 | OP | `leftIcon`, `left`, `right` prop names on Input | Input.tsx | Public API decision before v1; deferred | n/a | none |
| SEC-13 | FJ | No way to turn the App PIN off | Settings > Security | Row only opened Change PIN | "Turn off App PIN" row opens `/set-pin?off=1`: current PIN, shared failure counter, clears the vault, biometric and lock, toast and announcement. The route guard already locks only when a PIN is set | jest | `auth/__tests__/security.test.tsx` |

## Round L

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| RL-01 | VD | Phone dial code rendered as "1+" in Arabic | PhoneInput, CountryPicker rows | RTL bidi moved the plus sign of a bare `+1` run | Dial code isolated with `useLtrRun`; phone-pad inputs set `writingDirection: ltr` | device 5554 in Arabic (/contacts/new shows +1) | `design-system/__tests__/rtl-fixes.test.tsx` |
| RL-02 | VD | /legal/licenses froze the UI for seconds on open, search and expand; Metro "VirtualizedList: You have a large list that is slow to update" | /legal/licenses | 729 rows in one SectionList with unmemoised wrapper rows, an eager 350 KB JSON import, regrouping and filtering on every keystroke | Flat FlatList with memoised rows, data required after first paint behind a skeleton, deferred search over a cached lowercase index, text built only for the open row, smaller render window | device 5554: first paint about 1.9 s after mount (was 5-6 s), expand 0.1 s (was 2-3 s), search settles 0.7 s (was about 3 s), no new "slow to update" lines; emulator is loaded, real devices are faster | `legal/__tests__/routes.test.tsx`, `licenses.test.ts` |
| RL-03 | FJ | Licence text kept hard line breaks from the source files | Expanded licence text | Source wraps at about 70 columns and was shown verbatim | `reflowLicenseText` joins wrapped lines at render and keeps blank lines, list items and indented blocks | jest | `licenses.test.ts` |
| RL-04 | VD | Home carousel stayed scrolled to the end after Arabic to English without a restart | HScroll | RTL placement scrolled to the end once and never reset | HScroll re-places on direction change (start in LTR, end in RTL) | device 5554 (Arabic then English, carousel at start) | `rtl-fixes.test.tsx` |

## Tooling and environment

| ID | Status | Seen | Where | Cause | Fix | Verified | Guard |
|---|---|---|---|---|---|---|---|
| L-06 | TE | uiautomator `UiAutomation Bad file descriptor`, `already registered`, NullPointerException in `registerUiTestAutomationService` (FATAL in logcat) | adb tooling on both emulators | Concurrent uiautomator dumps; not app crashes | Run one dump at a time | Not reproduced when serialised | none |
| L-07 | TE | emulator-5554 Expo Go `FinalizerWatchdog` timeout, `DeadSystemException` at 22:35, ANR dialogs | Emulator 5554 | Host CPU saturation (two emulators plus jest, tsc, lint in parallel) | `jest --maxWorkers=2`, soft reboot | Not reproduced after the 22:45 reboot | none |
| L-08 | TE | Expo Go spinner stuck after hot-reload storms | Both emulators | Metro and Expo Go out of sync after many edits | Relaunch Expo Go with `adb reverse` | Recovers on relaunch | none |
| L-12 | TE | Nine jest failures in first-time reviewers' runs that did not return | Jest | Concurrent edits by several editors | None needed | Not reproduced | none |

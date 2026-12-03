# Accessibility

Courio targets WCAG 2.2 AA. The status below is honest: "device" means checked on an Android emulator (TalkBack where noted); "jest" means covered by tests only. iOS VoiceOver and web keyboard checks have not been run yet.

## Always on

| Guarantee | Status |
| --- | --- |
| Accessible labels and roles on primitives (`IconButton` requires a `label`) | Implemented (jest; TalkBack spot checks on auth screens) |
| Logical focus and reading order | Implemented, verify per screen |
| 44 pt minimum touch targets (`layout.minTouch`) | Implemented (jest) |
| AA contrast for text and controls in every preset and scheme, enforced by `npm run audit:contrast` | Implemented (script) |
| Text size preference (default, large, xlarge) with capped font scaling | Implemented (device: Send, Profile, Home map at Largest) |
| Reduce motion (system, reduced, full) applied across animations | Implemented (device) |
| Haptics and sounds can be turned off | Implemented (jest) |
| Spoken announcements (`announce()`, Android live region via `<LiveAnnouncer/>`) | Implemented (device: TalkBack spoke PIN progress, wrong PIN, lockout, OTP errors and "Resend code is available") |
| Form errors spoken once (`<ErrorText/>`; `live={false}` + one `announce()` for ticking countdowns) | Implemented (device: TalkBack on Lock, Set PIN, OTP) |

## Code entry (PIN and OTP)

| Behaviour | Status |
| --- | --- |
| Keypad keys are buttons labelled with their digit; Delete has the hint "Removes the last digit" | Implemented (device: accessibility tree) |
| PIN progress spoken as "x of 4 digits entered" (digits are never spoken) | Implemented (device: TalkBack) |
| OTP field label "Verification code, x of 6 digits entered", hint "Type or paste the 6-digit code", "Paste code" action | Implemented (device: TalkBack reads the label and "Actions available"; paste covered by jest) |
| Wrong PIN / wrong code with tries left, lockout spoken once instead of every second | Implemented (device: TalkBack) |
| Set PIN: "Enter it once more" and the mismatch message are announced | Implemented (device: confirm step via TalkBack; mismatch on screen only) |
| Resend countdown is not a live region; "Resend code is available" is spoken when it ends | Implemented (device: TalkBack) |

## In-app Accessibility screen

The screen is `src/app/settings/accessibility.tsx`. Every option below exists, is persisted and has tests; none of them has been checked with VoiceOver yet.

| Option | Status |
| --- | --- |
| Screen reader mode (Auto, On, Off): longer toasts, extra announcements, map summaries via `describeMapPoint` / `<MapSummary/>` | Implemented (jest; not device-verified beyond the Auto row) |
| Bold text (every weight one step up) | Implemented (jest; not device-verified) |
| High contrast (`npm run audit:contrast -- --high-contrast`) | Implemented (script + jest; not device-verified) |
| Larger targets (56 pt rows and hit slop) | Implemented (jest; not device-verified) |
| Tap alternatives to swipe and hold gestures (`<ConfirmAction/>` for `SwipeToConfirm`, `HoldToConfirm`) | Implemented (jest; not device-verified) |
| Visual alerts for sounds and haptics | Implemented (jest; not device-verified) |
| Simple mode | Implemented (jest; not device-verified) |
| Colour-blind-safe status (icon and label, never colour alone) | Implemented (jest; not device-verified) |

## Not verified yet

- VoiceOver on iOS (announcement queue and priority, focus moves to sheet titles).
- TalkBack outside the auth screens, search and the pickup sheet (spot checks only), including map summaries and their custom actions.
- Modal sheet titles take screen-reader focus on open (jest); the spoken result on TalkBack and VoiceOver was not verified.
- Keyboard and screen reader on web.
- Larger targets in dense rows (keypads, tab bar) and bold text truncation at Largest.

## Testing

Test with VoiceOver and TalkBack, 200% text, reduce motion on, and both schemes. Add tests with `@/test-utils` and query by role and name. On Android, TalkBack's "Display speech output" plus Developer settings > Log output level VERBOSE writes what it speaks to logcat (`ttsOutput=`), which is how the rows above marked TalkBack were checked.

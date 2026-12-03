# Theming

One theme definition skins the whole app. Primitives, composites and illustrations read only theme tokens, so a preset swap re-skins everything at runtime. The full token reference is in [ARCHITECTURE.md](ARCHITECTURE.md#3-theme-and-tokens-api-design-system).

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

Register it in `themePresets`, or pass `<ThemeProvider themes={{ ...themePresets, acme }}>`. Then run `npm run audit:contrast`.

## Playground

Settings > Appearance > Theme playground (`/settings/playground`, also linked from the component gallery) previews a brand on the real components before you write any code:

- Pick the brand colour with the hex field, a swatch or the hue slider; choose the label colour (auto, light, dark), neutrals (warm, cool, neutral), corners (`radiusScale` 0.5, 1 or 1.4), light or dark preview and high contrast.
- The preview renders Buttons, Input, Chips, Tags, ListRow, Card, ProgressBar, Switch, an OrderCard and a tab bar inside `<ThemePreview>`, so the app theme does not change until you tap **Apply to app**.
- The accessibility readout shows the contrast of the key pairs (label on primary fill, primary text on canvas and cards, focus ring, control border) with AA/AAA badges, computed with `contrastRatio` from `color.ts` like `npm run audit:contrast`, and explains when `createTheme` darkened or lightened the fill.
- **Copy code** copies a ready `createTheme({...})` call for `presets.ts`. **Apply to app** registers it as the `custom` preset and persists it (`courio.custom-theme.v1`); **Remove custom theme** returns to Courio.

<img src="assets/screens/theme-playground-light.png" width="240" alt="Theme playground, light" /> <img src="assets/screens/theme-playground-dark.png" width="240" alt="Theme playground, dark" /> <img src="assets/gifs/theme-playground.gif" width="240" alt="Theme playground demo" />

## Presets

`courio` (orange, default), `ocean` (blue), `forest` (green), `mono` (black, inverts in dark mode). Switch at runtime with `useThemePreset()` and `useThemePreference()`; both persist.

## Tokens

Read tokens with `useTheme()`: `colors`, `spacing`, `radius`, `typography`, `layout`, `zIndex`, `shadow(level)`.

- Never use hex values or raw spacing in features.
- Solid fills with text use `primaryFill` + `onPrimary`; text uses `primaryText`; strokes and focus rings use `primaryStrong`.
- Raw `colors.primary` is for illustrations and decorative accents only. `npm run audit:tokens` flags misuse.

## Call-to-action rule

Each screen has one solid brand action. The other actions step down in weight, so the brand colour always points at the next step.

| Role | Variant | Use for |
| --- | --- | --- |
| `CTA_EMPHASIS.screen` | `primary` (`primaryFill` + `onPrimary`) | The single commit or next step: the sticky footer CTA, the raised Send tab, an empty state's main action |
| `CTA_EMPHASIS.inline` | `secondary` (tonal) | Actions inside cards and rows: Track on the live card, promo "View offer", Top up on the wallet strip |
| `CTA_EMPHASIS.support` | `outline` | Alternatives next to the primary (Add a payment method), CTAs on filled or ink cards |
| `CTA_EMPHASIS.destructive` | `danger` | Delete, cancel or discard |

- Ghost buttons are for low-emphasis text actions (Not now, Skip).
- The mapping lives in `CTA_EMPHASIS` (`src/design-system/components/Button.tsx`). To bring back solid in-card buttons, set `inline: 'primary'`.
- Courio uses a dark label on the bright brand fill (`primaryLabel: 'dark'`, about 6.7:1). Ocean and Forest use white labels and Mono inverts. `npm run audit:contrast` checks every preset.

## Accessibility of themes

`createTheme` corrects every brand colour to WCAG 2.2 AA per scheme while keeping `primary` as given. Explicit `light` and `dark` overrides are not corrected, so re-run `npm run audit:contrast` after using them.

Illustrations take `useTheme().illustration`, for example `<CourierHero palette={illustration} />`.

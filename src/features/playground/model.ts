import { contrastRatio, customBrandInput, HC_TEXT, hexToOklch, luminance, oklchToHex, themePresets, type CustomBrand, type ThemeColors } from '@/design-system';

export type RadiusPreset = 'sharp' | 'default' | 'round';

export const RADIUS_SCALES: Record<RadiusPreset, number> = { sharp: 0.5, default: 1, round: 1.4 };

export const DEFAULT_BRAND: CustomBrand = { primary: themePresets.courio.swatch, primaryLabel: 'auto', neutral: 'warm', radiusScale: 1 };

// Brand ideas to start from: the built-in presets plus a few hues they do not cover.
export const BRAND_SWATCHES: readonly { label: string; hex: string }[] = [
  ...Object.values(themePresets).map((p) => ({ label: p.label, hex: p.swatch })),
  { label: 'Violet', hex: '#7C3AED' },
  { label: 'Rose', hex: '#E11D74' },
  { label: 'Sun', hex: '#F5C518' },
];

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

// `#abc`, `abc`, `#aabbcc` or `aabbcc` as `#AABBCC`; anything else is null.
export function normalizeHex(input: string): string | null {
  const match = HEX.exec(input.trim());
  if (!match) return null;
  const body = match[1].length === 3 ? match[1].split('').map((c) => c + c).join('') : match[1];
  return `#${body.toUpperCase()}`;
}

export const hexError = (input: string) => (normalizeHex(input) ? undefined : 'Enter a hex colour like #FF6A1A or F60.');

export const hueOf = (hex: string) => Math.round(hexToOklch(hex).h) % 360;

// Same lightness on a new hue; greys gain enough chroma for the hue to show.
export function withHue(hex: string, hue: number) {
  const o = hexToOklch(hex);
  return oklchToHex({ l: Math.min(0.85, Math.max(0.35, o.l)), c: Math.max(o.c, 0.12), h: hue });
}

// Sample stops for the hue track gradient.
export const hueStops = (count = 7) => Array.from({ length: count }, (_, i) => oklchToHex({ l: 0.68, c: 0.16, h: (i * 360) / (count - 1) })) as [string, string, ...string[]];

export type ContrastRole = 'text' | 'ui';
export type ContrastGrade = 'AAA' | 'AA' | 'Fail';

export type ContrastRow = { id: string; label: string; fg: string; bg: string; ratio: number; role: ContrastRole; grade: ContrastGrade };

// WCAG 2.2: text needs 4.5:1 (AA) or 7:1 (AAA); borders and focus indicators need 3:1.
export function gradeFor(ratio: number, role: ContrastRole): ContrastGrade {
  if (role === 'ui') return ratio >= 3 ? 'AA' : 'Fail';
  if (ratio >= HC_TEXT) return 'AAA';
  return ratio >= 4.5 ? 'AA' : 'Fail';
}

const PAIRS: readonly { id: string; label: string; fg: keyof ThemeColors; bg: keyof ThemeColors; role: ContrastRole }[] = [
  { id: 'label', label: 'Label on primary fill', fg: 'onPrimary', bg: 'primaryFill', role: 'text' },
  { id: 'primary-canvas', label: 'Primary text on canvas', fg: 'primaryText', bg: 'canvas', role: 'text' },
  { id: 'primary-surface', label: 'Primary text on card', fg: 'primaryText', bg: 'surface', role: 'text' },
  { id: 'body', label: 'Body text on canvas', fg: 'text', bg: 'canvas', role: 'text' },
  { id: 'muted', label: 'Secondary text on card', fg: 'textMuted', bg: 'surface', role: 'text' },
  { id: 'focus', label: 'Focus ring on canvas', fg: 'primaryStrong', bg: 'canvas', role: 'ui' },
  { id: 'border', label: 'Control border on card', fg: 'control', bg: 'surface', role: 'ui' },
];

// The key pairs, measured with the same contrastRatio the contrast audit uses.
export function contrastReadout(colors: ThemeColors): ContrastRow[] {
  return PAIRS.map((p) => {
    const fg = colors[p.fg] as string;
    const bg = colors[p.bg] as string;
    const ratio = contrastRatio(fg, bg);
    return { id: p.id, label: p.label, fg, bg, ratio, role: p.role, grade: gradeFor(ratio, p.role) };
  });
}

export const formatRatio = (ratio: number) => `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1`;

// Explains when createTheme moved the fill away from the picked colour so its label stays readable.
export function fillCorrection(picked: string, colors: ThemeColors): string | null {
  if (colors.primaryFill.toUpperCase() === picked.toUpperCase()) return null;
  const way = luminance(colors.primaryFill) < luminance(picked) ? 'darkened' : 'lightened';
  return `Fill ${way} from ${picked} to ${colors.primaryFill.toUpperCase()} so its ${colors.onPrimary === '#FFFFFF' ? 'white' : 'dark'} label reaches ${formatRatio(contrastRatio(colors.onPrimary, colors.primaryFill))}. Your colour stays as the brand accent.`;
}

// The createTheme input as source, in the same shape presets.ts uses.
export function snippetInput(brand: CustomBrand) {
  const input = customBrandInput(brand, 'brand', 'Brand');
  const lines = [`  name: '${input.name}',`, `  label: '${input.label}',`, `  primary: '${input.primary}',`];
  if (input.primaryLabel !== 'auto') lines.push(`  primaryLabel: '${input.primaryLabel}',`);
  lines.push(`  neutral: '${input.neutral}',`);
  if (input.radiusScale !== 1) lines.push(`  radiusScale: ${input.radiusScale},`);
  return `{\n${lines.join('\n')}\n}`;
}

export function themeSnippet(brand: CustomBrand) {
  return [
    `// src/design-system/presets.ts`,
    `export const brand = createTheme(${snippetInput(brand)});`,
    ``,
    `// Register it: add \`brand\` to themePresets (or pass <ThemeProvider themes={{ ...themePresets, brand }}>),`,
    `// then run npm run audit:contrast.`,
  ].join('\n');
}

export const sameBrand = (a: CustomBrand | null, b: CustomBrand) =>
  !!a && a.primary === b.primary && a.primaryLabel === b.primaryLabel && a.neutral === b.neutral && a.radiusScale === b.radiusScale;

export type BrandColors = {
  primary: string;
  primaryDeep: string;
  primarySoft?: string;
};

export const palette = {
  primary: '#FF6A1A',
  primaryDeep: '#E8550A',
  primaryLight: '#FF9552',
  primarySoft: '#FFE7D6',
  primaryMuted: '#FFCBA8',
  peach: '#FFE7D6',
  peachSoft: '#FFF4EC',
  peachDeep: '#FFCBA8',
  ink: '#16130F',
  slate: '#6B6460',
  line: '#EFE8E2',
  paper: '#FFFFFF',
  surfaceAlt: '#EADFD5',
  cream: '#FFF9F3',
  success: '#1FA971',
  successSoft: '#D5F2E4',
  warning: '#F5A524',
  danger: '#E5484D',
  dangerSoft: '#FCE0E1',
  info: '#3B82F6',
  infoSoft: '#DCE9FD',
  mint: '#2DBE9B',
  sky: '#5EA8F7',
  sun: '#FFC53D',
  berry: '#E5567E',
  plum: '#7C5CDB',
  kraft: '#EBAA68',
  kraftLight: '#F7CB93',
  kraftDeep: '#C98142',
  tape: '#FFF1DC',
  stone: '#E7DFD7',
  stoneDeep: '#C8BCB1',
  charcoal: '#2C2621',
  charcoalSoft: '#463D36',
  road: '#E6E0DA',
  shadow: '#5A3A22',
  onPrimary: '#FFFFFF',
  water: '#CFE6FB',
  park: '#D7F0E3',
  marking: '#FFFFFF',
};

export type Palette = typeof palette;

const hex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');

// Linear mix of two #RRGGBB colours (own copy: illustrations never import the design system).
export function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => hex(v + (pb[i] - v) * t)).join('')}`;
}

const luminance = (c: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// Builds a full illustration palette from a theme's brand colours; neutrals, skin and accent hues stay fixed.
export function paletteFromBrand(brand: BrandColors, mode: 'light' | 'dark' = 'light'): Palette {
  const soft = brand.primarySoft ?? mix(brand.primary, '#FFFFFF', 0.84);
  const base: Palette = {
    ...palette,
    primary: brand.primary,
    primaryDeep: brand.primaryDeep,
    primaryLight: mix(brand.primary, '#FFFFFF', 0.28),
    primarySoft: soft,
    primaryMuted: mix(brand.primary, '#FFFFFF', 0.62),
    peach: soft,
    peachSoft: mix(brand.primary, '#FFFFFF', 0.93),
    peachDeep: mix(brand.primary, '#FFFFFF', 0.62),
    onPrimary: luminance(brand.primary) > 0.45 ? palette.ink : '#FFFFFF',
  };
  return mode === 'dark' ? toDark(base) : base;
}

function toDark(p: Palette): Palette {
  return {
    ...p,
    paper: '#2A2420',
    cream: '#221D19',
    surfaceAlt: '#1F1B18',
    stone: '#3A332D',
    stoneDeep: '#5A4F46',
    primarySoft: mix(p.primary, '#2A2420', 0.78),
    primaryMuted: mix(p.primary, '#2A2420', 0.5),
    peach: mix(p.primary, '#0F0D0B', 0.84),
    peachSoft: mix(p.primary, '#0F0D0B', 0.9),
    peachDeep: mix(p.primary, '#0F0D0B', 0.7),
    ink: '#F6F1EC',
    slate: '#A39A93',
    line: '#2E2924',
    road: '#2B2622',
    shadow: '#000000',
    water: '#1A2B40',
    park: '#1D3024',
    marking: '#5E554D',
  };
}

export const darkPalette: Palette = toDark(palette);

export const skinTones = ['#F6D2B5', '#E9B48F', '#C98A62', '#9C6644', '#6E4630'] as const;
export const hairTones = ['#2B211C', '#4A3326', '#7A4B2C', '#C9873F', '#1B1B22', '#B9B2AC'] as const;

type RGB = { r: number; g: number; b: number };

const clamp = (n: number) => Math.min(255, Math.max(0, Math.round(n)));

export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export const rgbToHex = ({ r, g, b }: RGB) =>
  `#${[r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

export function mix(a: string, b: string, amount: number) {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex({ r: x.r + (y.r - x.r) * amount, g: x.g + (y.g - x.g) * amount, b: x.b + (y.b - x.b) * amount });
}

export const withAlpha = (hex: string, a: number) =>
  `${hex.slice(0, 7)}${clamp(a * 255)
    .toString(16)
    .padStart(2, '0')}`;

export function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const ch = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

export function contrastRatio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (hi + 0.05) / (lo + 0.05);
}

export const readableOn = (bg: string, light = '#FFFFFF', dark = '#111111') =>
  contrastRatio(bg, light) >= contrastRatio(bg, dark) ? light : dark;

export type Oklch = { l: number; c: number; h: number };

const toLinear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

export function hexToOklch(hex: string): Oklch {
  const { r, g, b } = hexToRgb(hex);
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, B), h: h < 0 ? h + 360 : h };
}

function oklchToLinear({ l: L, c, h }: Oklch) {
  const A = c * Math.cos((h * Math.PI) / 180);
  const B = c * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (o: Oklch) => oklchToLinear(o).every((v) => v >= -1e-5 && v <= 1 + 1e-5);

// Keeps lightness and hue, reducing chroma until the colour fits in sRGB.
export function oklchToHex(o: Oklch) {
  let target = o;
  if (!inGamut(o)) {
    let [lo, hi] = [0, o.c];
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut({ ...o, c: mid })) lo = mid;
      else hi = mid;
    }
    target = { ...o, c: lo };
  }
  const [r, g, b] = oklchToLinear(target).map((v) => fromLinear(Math.min(1, Math.max(0, v))));
  return rgbToHex({ r, g, b });
}

export const minContrast = (fg: string, backgrounds: readonly string[]) => Math.min(...backgrounds.map((bg) => contrastRatio(fg, bg)));

export type ContrastDirection = 'darken' | 'lighten' | 'auto';

const STEP = 0.0025;

function search(color: string, backgrounds: readonly string[], target: number, dir: 1 | -1) {
  const base = hexToOklch(color);
  for (let l = base.l; dir < 0 ? l >= 0 : l <= 1; l += dir * STEP) {
    const hex = oklchToHex({ ...base, l });
    if (minContrast(hex, backgrounds) >= target) return { hex, shift: Math.abs(l - base.l) };
  }
  return undefined;
}

// Closest colour (same OKLCH hue and chroma where sRGB allows) reaching `target` against every background.
export function ensureContrast(color: string, backgrounds: readonly string[], target: number, direction: ContrastDirection = 'auto') {
  const solid = color.slice(0, 7).toUpperCase();
  if (minContrast(solid, backgrounds) >= target) return solid;
  const found = [direction !== 'lighten' && search(solid, backgrounds, target, -1), direction !== 'darken' && search(solid, backgrounds, target, 1)]
    .filter((r): r is { hex: string; shift: number } => !!r)
    .sort((a, b) => a.shift - b.shift)[0];
  if (found) return found.hex;
  return minContrast('#000000', backgrounds) >= minContrast('#FFFFFF', backgrounds) ? '#000000' : '#FFFFFF';
}

// Flattens a #RRGGBBAA colour over an opaque background.
export function composite(fg: string, bg: string) {
  const a = fg.length > 7 ? parseInt(fg.slice(7, 9), 16) / 255 : 1;
  return mix(bg, fg.slice(0, 7), a);
}

export type LabelPreference = 'auto' | 'light' | 'dark';

// White label unless the brand colour is inherently light (white would need a large lightness shift).
export function solidPair(color: string, preference: LabelPreference, light = '#FFFFFF', dark = '#111111', target = 4.5) {
  const lightFill = ensureContrast(color, [light], target, 'darken');
  const pickLight = preference === 'light' || (preference === 'auto' && hexToOklch(color).l - hexToOklch(lightFill).l <= 0.15);
  return pickLight ? { fill: lightFill, on: light } : { fill: ensureContrast(color, [dark], target, 'lighten'), on: dark };
}

export function shiftLightness(color: string, delta: number) {
  const o = hexToOklch(color);
  return oklchToHex({ ...o, l: Math.min(1, Math.max(0, o.l + delta)) });
}

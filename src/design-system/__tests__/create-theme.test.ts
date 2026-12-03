import { composite, contrastRatio, createTheme, ensureContrast, hexToOklch, mix, readableOn, solidPair, themePresets, withAlpha, type ThemeColors } from '@/design-system';

const HEX = /^#[0-9A-F]{6}([0-9A-F]{2})?$/i;
const TOKEN_KEYS: (keyof ThemeColors)[] = [
  'primary', 'primaryDeep', 'primaryPressed', 'primarySoft', 'onPrimary', 'primaryFill', 'primaryFillPressed', 'primaryText', 'primaryStrong', 'inversePrimary', 'peach', 'peachSoft',
  'canvas', 'surface', 'elevated', 'sunken', 'line', 'lineStrong', 'control',
  'text', 'textMuted', 'textSubtle', 'textInverse',
  ...(['success', 'warning', 'danger', 'info'] as const).flatMap((t) => [t, `${t}Soft`, `${t}Text`, `${t}Fill`, `on${t[0].toUpperCase()}${t.slice(1)}`] as (keyof ThemeColors)[]),
  'overlay', 'scrim', 'shadow', 'ripple', 'rippleOnPrimary', 'skeleton', 'skeletonHighlight',
  'gradientHero', 'gradientPrimary', 'gradientBrand', 'tabBar', 'thumb', 'island', 'onIsland', 'onIslandMuted',
];

const schemes = ['light', 'dark'] as const;
const cases = Object.values(themePresets).flatMap((preset) => schemes.map((scheme) => [preset.name, scheme, preset[scheme]] as const));

const TEXT = 4.5;
const UI = 3;
const SURFACES = ['canvas', 'surface', 'elevated', 'sunken'] as const;
const TONES = ['success', 'warning', 'danger', 'info'] as const;

function expectContrast(id: string, fg: string, bg: string, min: number) {
  const ratio = contrastRatio(fg, composite(bg, '#FFFFFF'));
  expect(ratio >= min ? 'pass' : `${id} is ${ratio.toFixed(2)}:1, needs ${min}:1`).toBe('pass');
}

describe('colour utilities', () => {
  it('computes WCAG contrast ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5);
    expect(contrastRatio('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
    expect(contrastRatio('#FFF', '#000')).toBeCloseTo(21, 5);
  });

  it('mixes, applies alpha and picks the readable foreground', () => {
    expect(mix('#000000', '#FFFFFF', 0.5)).toBe('#808080');
    expect(mix('#FF0000', '#0000FF', 0)).toBe('#FF0000');
    expect(withAlpha('#112233', 0.5)).toBe('#11223380');
    expect(withAlpha('#11223344', 1)).toBe('#112233ff');
    expect(readableOn('#FFFFFF')).toBe('#111111');
    expect(readableOn('#101010')).toBe('#FFFFFF');
  });
});

describe('createTheme', () => {
  it('builds a complete light and dark token set from a single brand colour', () => {
    const theme = createTheme({ name: 'acme', primary: '#7C3AED' });
    expect(theme).toMatchObject({ name: 'acme', label: 'acme', swatch: '#7C3AED' });
    for (const scheme of schemes) {
      expect(Object.keys(theme[scheme]).sort()).toEqual([...TOKEN_KEYS].sort());
    }
  });

  it('applies primaryDark, status and per-scheme overrides', () => {
    const theme = createTheme({ name: 'acme', primary: '#7C3AED', primaryDark: '#A78BFA', status: { success: '#16A34A' }, light: { canvas: '#F8F7FF' } });
    expect(theme.light.primary).toBe('#7C3AED');
    expect(theme.dark.primary).toBe('#A78BFA');
    expect(theme.light.success).toBe('#16A34A');
    expect(theme.light.canvas).toBe('#F8F7FF');
    expect(theme.dark.canvas).not.toBe('#F8F7FF');
  });

  it('picks a dark label for light brand colours', () => {
    const lime = createTheme({ name: 'lime', primary: '#D9F99D' });
    expect(contrastRatio(lime.light.onPrimary, lime.light.primary)).toBeGreaterThanOrEqual(4.5);
  });
});

describe.each(cases)('preset %s (%s)', (name, scheme, c) => {
  it('defines every token with a valid colour', () => {
    for (const key of TOKEN_KEYS) {
      const value = c[key];
      const values = Array.isArray(value) ? value : [value];
      expect(values.length).toBeGreaterThan(0);
      values.forEach((v) => expect({ key, v, valid: HEX.test(v) }).toMatchObject({ valid: true }));
    }
  });

  const flat = (tint: string) => composite(tint, c.surface);

  it('keeps every text token at AA (≥ 4.5:1) on every surface', () => {
    for (const bg of SURFACES) {
      for (const fg of ['text', 'textMuted', 'textSubtle', 'primaryText', ...TONES.map((t) => `${t}Text` as const)] as const) {
        expectContrast(`${name}.${scheme}.${fg}/${bg}`, c[fg], c[bg], TEXT);
      }
    }
  });

  it('keeps brand and status text readable on their tinted backgrounds (≥ 4.5:1)', () => {
    expectContrast(`${name}.${scheme}.primaryText/primarySoft`, c.primaryText, flat(c.primarySoft), TEXT);
    expectContrast(`${name}.${scheme}.primaryText/peach`, c.primaryText, c.peach, TEXT);
    for (const t of TONES) expectContrast(`${name}.${scheme}.${t}Text/${t}Soft`, c[`${t}Text`], flat(c[`${t}Soft`]), TEXT);
    expectContrast(`${name}.${scheme}.inversePrimary/text`, c.inversePrimary, c.text, TEXT);
  });

  it('keeps solid fills readable under their labels (≥ 4.5:1), including every gradient stop', () => {
    expectContrast(`${name}.${scheme}.onPrimary/primaryFill`, c.onPrimary, c.primaryFill, TEXT);
    expectContrast(`${name}.${scheme}.onPrimary/primaryFillPressed`, c.onPrimary, c.primaryFillPressed, TEXT);
    c.gradientPrimary.forEach((stop, i) => expectContrast(`${name}.${scheme}.onPrimary/gradientPrimary[${i}]`, c.onPrimary, stop, TEXT));
    expectContrast(`${name}.${scheme}.onSuccess/successFill`, c.onSuccess, c.successFill, TEXT);
    expectContrast(`${name}.${scheme}.onWarning/warningFill`, c.onWarning, c.warningFill, TEXT);
    expectContrast(`${name}.${scheme}.onDanger/dangerFill`, c.onDanger, c.dangerFill, TEXT);
    expectContrast(`${name}.${scheme}.onInfo/infoFill`, c.onInfo, c.infoFill, TEXT);
  });

  it('keeps UI components and focus indicators distinguishable (≥ 3:1)', () => {
    for (const bg of SURFACES) expectContrast(`${name}.${scheme}.primaryStrong/${bg}`, c.primaryStrong, c[bg], UI);
    expectContrast(`${name}.${scheme}.primaryStrong/primarySoft`, c.primaryStrong, flat(c.primarySoft), UI);
    expectContrast(`${name}.${scheme}.switchKnob/primaryFill`, c.onPrimary, c.primaryFill, UI);
    for (const bg of SURFACES) expectContrast(`${name}.${scheme}.control/${bg}`, c.control, c[bg], UI);
    for (const tone of ['successText', 'warningText', 'dangerText'] as const) for (const bg of SURFACES) expectContrast(`${name}.${scheme}.${tone}/${bg}`, c[tone], c[bg], UI);
  });
});

describe('ensureContrast', () => {
  const brands = ['#FF6A1A', '#1F6BFF', '#13795B', '#7C3AED', '#E5484D', '#F5A524', '#0EA5E9', '#D9F99D', '#FFD60A', '#EC4899', '#2FAE84', '#4D8BFF'];
  const backgrounds = ['#FFFFFF', '#FAF7F4', '#F6F8FB', '#0F0D0B', '#131922', '#1A1714'];
  const targets = [1.5, 2, 3, 3.5, 4.5, 5.5, 7];
  const hueDistance = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

  it('never returns a colour below the target', () => {
    for (const brand of brands) for (const bg of backgrounds) for (const target of targets) {
      expect(contrastRatio(ensureContrast(brand, [bg], target), bg)).toBeGreaterThanOrEqual(target);
    }
  });

  it('is monotonic: a higher target never moves the colour back towards the background', () => {
    for (const brand of brands) for (const bg of backgrounds) {
      const ratios = targets.map((target) => contrastRatio(ensureContrast(brand, [bg], target), bg));
      ratios.slice(1).forEach((r, i) => expect(r).toBeGreaterThanOrEqual(ratios[i] - 1e-9));
    }
  });

  it('preserves the OKLCH hue of chromatic colours', () => {
    for (const brand of brands) for (const bg of backgrounds) {
      const out = ensureContrast(brand, [bg], TEXT);
      const o = hexToOklch(out);
      if (o.c > 0.04) expect(hueDistance(o.h, hexToOklch(brand).h)).toBeLessThan(6);
    }
  });

  it('returns the input untouched when it already passes', () => {
    expect(ensureContrast('#13795B', ['#FFFFFF'], TEXT)).toBe('#13795B');
  });

  it('pairs light brand colours with a dark label and saturated ones with white', () => {
    expect(solidPair('#D9F99D', 'auto').on).toBe('#111111');
    expect(solidPair('#FF6A1A', 'auto').on).toBe('#FFFFFF');
    expect(solidPair('#FF6A1A', 'dark')).toEqual({ fill: '#FF6A1A', on: '#111111' });
  });

  it('auto-corrects any brand colour passed to createTheme', () => {
    for (const brand of brands) {
      const theme = createTheme({ name: 'x', primary: brand });
      for (const scheme of schemes) {
        const c = theme[scheme];
        expect(contrastRatio(c.onPrimary, c.primaryFill)).toBeGreaterThanOrEqual(TEXT);
        for (const bg of SURFACES) expect(contrastRatio(c.primaryText, c[bg])).toBeGreaterThanOrEqual(TEXT);
        expect(c.primary).toBe(brand);
      }
    }
  });
});

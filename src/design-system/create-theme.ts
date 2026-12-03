import { composite, ensureContrast, mix, shiftLightness, solidPair, withAlpha, type LabelPreference } from './color';

export type ThemeColors = {
  primary: string;
  primaryDeep: string;
  primaryPressed: string;
  primarySoft: string;
  onPrimary: string;
  primaryFill: string;
  primaryFillPressed: string;
  primaryText: string;
  primaryStrong: string;
  inversePrimary: string;
  peach: string;
  peachSoft: string;
  canvas: string;
  surface: string;
  elevated: string;
  sunken: string;
  line: string;
  lineStrong: string;
  control: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  textInverse: string;
  success: string;
  successSoft: string;
  successText: string;
  successFill: string;
  onSuccess: string;
  warning: string;
  warningSoft: string;
  warningText: string;
  warningFill: string;
  onWarning: string;
  danger: string;
  dangerSoft: string;
  dangerText: string;
  dangerFill: string;
  onDanger: string;
  info: string;
  infoSoft: string;
  infoText: string;
  infoFill: string;
  onInfo: string;
  overlay: string;
  scrim: string;
  shadow: string;
  ripple: string;
  rippleOnPrimary: string;
  skeleton: string;
  skeletonHighlight: string;
  gradientHero: readonly [string, string, ...string[]];
  gradientPrimary: readonly [string, string, ...string[]];
  gradientBrand: readonly [string, string, ...string[]];
  tabBar: string;
  thumb: string;
  island: string;
  onIsland: string;
  onIslandMuted: string;
};

export type NeutralScale = {
  canvas: string;
  surface: string;
  elevated: string;
  sunken: string;
  line: string;
  lineStrong: string;
  text: string;
  textMuted: string;
  textSubtle: string;
};

export const neutrals = {
  warm: {
    light: { canvas: '#FAF7F4', surface: '#FFFFFF', elevated: '#FFFFFF', sunken: '#F4EFEA', line: '#EFE8E2', lineStrong: '#E0D6CD', text: '#16130F', textMuted: '#6B6460', textSubtle: '#9A928C' },
    dark: { canvas: '#0F0D0B', surface: '#1A1714', elevated: '#24201C', sunken: '#141210', line: '#2E2924', lineStrong: '#3A342E', text: '#F6F1EC', textMuted: '#A39A93', textSubtle: '#7A726C' },
  },
  cool: {
    light: { canvas: '#F6F8FB', surface: '#FFFFFF', elevated: '#FFFFFF', sunken: '#EEF2F7', line: '#E4E9F0', lineStrong: '#D3DBE6', text: '#0E1726', textMuted: '#5B6676', textSubtle: '#8B95A5' },
    dark: { canvas: '#0B0F14', surface: '#131922', elevated: '#1B2330', sunken: '#0F141B', line: '#263040', lineStrong: '#323D4F', text: '#EEF2F7', textMuted: '#93A0B2', textSubtle: '#6B778A' },
  },
  neutral: {
    light: { canvas: '#F7F7F6', surface: '#FFFFFF', elevated: '#FFFFFF', sunken: '#F0F0EE', line: '#E8E8E6', lineStrong: '#D9D9D6', text: '#141414', textMuted: '#636363', textSubtle: '#939393' },
    dark: { canvas: '#0D0D0D', surface: '#171717', elevated: '#212121', sunken: '#121212', line: '#2B2B2B', lineStrong: '#383838', text: '#F3F3F2', textMuted: '#9E9E9E', textSubtle: '#747474' },
  },
} as const satisfies Record<string, { light: NeutralScale; dark: NeutralScale }>;

export type NeutralTone = keyof typeof neutrals;

export type BrandInput = {
  name: string;
  label?: string;
  primary: string;
  primaryDeep?: string;
  primaryDark?: string;
  soft?: string;
  softer?: string;
  softDark?: string;
  neutral?: NeutralTone;
  primaryLabel?: LabelPreference;
  status?: Partial<Record<'success' | 'warning' | 'danger' | 'info', string>>;
  light?: Partial<ThemeColors>;
  dark?: Partial<ThemeColors>;
  // Multiplies every corner radius token except `none` and `pill` (1 = default).
  radiusScale?: number;
};

export type ThemeDefinition = {
  name: string;
  label: string;
  swatch: string;
  light: ThemeColors;
  dark: ThemeColors;
  radiusScale?: number;
};

const defaultStatus = { success: '#1FA971', warning: '#F5A524', danger: '#E5484D', info: '#3B82F6' };

const AA_TEXT = 4.5;
const AA_UI = 3;

type Tone = 'success' | 'warning' | 'danger' | 'info';

function build(scheme: 'light' | 'dark', input: BrandInput): ThemeColors {
  const isDark = scheme === 'dark';
  const overrides = (isDark ? input.dark : input.light) ?? {};
  const ink = neutrals[input.neutral ?? 'warm'].light.text;
  const base = neutrals[input.neutral ?? 'warm'][scheme];
  const n: NeutralScale = { ...base, ...pickNeutrals(overrides) };
  const surfaces = [n.canvas, n.surface, n.elevated, n.sunken];
  const status = { ...defaultStatus, ...input.status };
  const primary = overrides.primary ?? (isDark ? (input.primaryDark ?? input.primary) : input.primary);
  const primaryDeep = isDark && input.primaryDark ? mix(input.primaryDark, '#000000', 0.12) : (input.primaryDeep ?? mix(input.primary, '#000000', 0.14));
  const soft = isDark ? (input.softDark ?? mix(primary, n.canvas, 0.84)) : (input.soft ?? mix(primary, '#FFFFFF', 0.85));
  const softer = isDark ? mix(soft, n.canvas, 0.45) : (input.softer ?? mix(primary, '#FFFFFF', 0.94));
  const alphaSoft = isDark ? 0.18 : 0.12;
  const primarySoft = withAlpha(primary, alphaSoft);
  const tinted = (tint: string) => [...surfaces, composite(tint, n.surface), composite(tint, n.canvas)];
  const brand = solidPair(primary, input.primaryLabel ?? 'auto', '#FFFFFF', ink);
  const away = brand.on === '#FFFFFF' ? -1 : 1;
  const toneBase: Record<Tone, string> = {
    success: isDark ? mix(status.success, '#FFFFFF', 0.12) : status.success,
    warning: status.warning,
    danger: isDark ? mix(status.danger, '#FFFFFF', 0.1) : status.danger,
    info: isDark ? mix(status.info, '#FFFFFF', 0.15) : status.info,
  };
  const toneSoft: Record<Tone, string> = {
    success: withAlpha(status.success, alphaSoft),
    warning: withAlpha(status.warning, isDark ? 0.18 : 0.14),
    danger: withAlpha(status.danger, isDark ? 0.18 : 0.1),
    info: withAlpha(status.info, alphaSoft),
  };
  const tone = (t: Tone, on: 'onSuccess' | 'onWarning' | 'onDanger' | 'onInfo') => {
    const pair = solidPair(toneBase[t], 'auto', '#FFFFFF', ink);
    return {
      [t]: toneBase[t],
      [`${t}Soft`]: toneSoft[t],
      [`${t}Text`]: ensureContrast(toneBase[t], tinted(toneSoft[t]), AA_TEXT),
      [`${t}Fill`]: pair.fill,
      [on]: pair.on,
    };
  };
  return {
    primary,
    primaryDeep,
    primaryPressed: primaryDeep,
    primarySoft,
    onPrimary: brand.on,
    primaryFill: brand.fill,
    primaryFillPressed: shiftLightness(brand.fill, away * 0.05),
    // Also readable on tonal buttons that sit on peach cards (CTA_EMPHASIS.inline).
    primaryText: ensureContrast(primary, [...tinted(primarySoft), soft, composite(primarySoft, soft), composite(primarySoft, softer)], AA_TEXT),
    primaryStrong: ensureContrast(primary, tinted(primarySoft), AA_UI),
    inversePrimary: ensureContrast(primary, [n.text], AA_TEXT),
    peach: soft,
    peachSoft: softer,
    ...n,
    control: ensureContrast(n.lineStrong, surfaces, AA_UI),
    textSubtle: ensureContrast(n.textSubtle, surfaces, AA_TEXT),
    textInverse: isDark ? ink : '#FFFFFF',
    ...(tone('success', 'onSuccess') as Pick<ThemeColors, 'success' | 'successSoft' | 'successText' | 'successFill' | 'onSuccess'>),
    ...(tone('warning', 'onWarning') as Pick<ThemeColors, 'warning' | 'warningSoft' | 'warningText' | 'warningFill' | 'onWarning'>),
    ...(tone('danger', 'onDanger') as Pick<ThemeColors, 'danger' | 'dangerSoft' | 'dangerText' | 'dangerFill' | 'onDanger'>),
    ...(tone('info', 'onInfo') as Pick<ThemeColors, 'info' | 'infoSoft' | 'infoText' | 'infoFill' | 'onInfo'>),
    overlay: withAlpha(isDark ? '#FFFFFF' : n.text, 0.04),
    scrim: withAlpha('#000000', isDark ? 0.6 : 0.42),
    shadow: isDark ? '#000000' : mix(primary, '#000000', 0.75),
    ripple: withAlpha(isDark ? '#FFFFFF' : n.text, isDark ? 0.1 : 0.08),
    rippleOnPrimary: withAlpha(brand.on, 0.24),
    skeleton: isDark ? mix(n.surface, '#FFFFFF', 0.05) : mix(n.sunken, n.canvas, 0.3),
    skeletonHighlight: isDark ? mix(n.surface, '#FFFFFF', 0.11) : mix(n.surface, n.canvas, 0.4),
    gradientHero: [soft, softer, n.canvas],
    gradientPrimary: [brand.fill, shiftLightness(brand.fill, away * 0.04), shiftLightness(brand.fill, away * 0.08)],
    gradientBrand: [mix(primary, '#FFFFFF', 0.16), primary, primaryDeep],
    tabBar: withAlpha(n.surface, 0.82),
    thumb: '#FFFFFF',
    island: '#000000',
    onIsland: '#FFFFFF',
    onIslandMuted: '#B4ADA8',
    ...overrides,
  };
}

const NEUTRAL_KEYS = ['canvas', 'surface', 'elevated', 'sunken', 'line', 'lineStrong', 'text', 'textMuted', 'textSubtle'] as const;

function pickNeutrals(overrides: Partial<ThemeColors>): Partial<NeutralScale> {
  return Object.fromEntries(NEUTRAL_KEYS.filter((k) => overrides[k] !== undefined).map((k) => [k, overrides[k]]));
}

export type ContrastLevel = 'standard' | 'high';
export type ThemeOptions = { contrast?: ContrastLevel };

// High contrast (Settings > Accessibility): text reaches 7:1 (WCAG AAA), borders and controls 4.5:1, dividers 3:1.
export const HC_TEXT = 7;
export const HC_UI = 4.5;

function labelFill(fill: string, on: string) {
  return ensureContrast(fill, [on], HC_TEXT, on === '#FFFFFF' ? 'darken' : 'lighten');
}

export function highContrastColors(c: ThemeColors): ThemeColors {
  const surfaces = [c.canvas, c.surface, c.elevated, c.sunken];
  const tinted = (tint: string) => [...surfaces, composite(tint, c.surface), composite(tint, c.canvas)];
  const textOn = [...surfaces, c.peach, c.peachSoft];
  const away = c.onPrimary === '#FFFFFF' ? -1 : 1;
  const primaryFill = labelFill(c.primaryFill, c.onPrimary);
  const tone = (t: 'success' | 'warning' | 'danger' | 'info', on: string) => ({
    [`${t}Text`]: ensureContrast(c[`${t}Text`], tinted(c[`${t}Soft`]), HC_TEXT),
    [`${t}Fill`]: labelFill(c[`${t}Fill`], on),
  });
  return {
    ...c,
    text: ensureContrast(c.text, textOn, HC_TEXT),
    textMuted: ensureContrast(c.textMuted, textOn, HC_TEXT),
    textSubtle: ensureContrast(c.textSubtle, textOn, HC_TEXT),
    primaryText: ensureContrast(c.primaryText, [...tinted(c.primarySoft), c.peach, c.peachSoft, composite(c.primarySoft, c.peach), composite(c.primarySoft, c.peachSoft)], HC_TEXT),
    primaryStrong: ensureContrast(c.primaryStrong, tinted(c.primarySoft), HC_UI),
    inversePrimary: ensureContrast(c.inversePrimary, [c.text], HC_TEXT),
    primaryFill,
    primaryFillPressed: shiftLightness(primaryFill, away * 0.05),
    gradientPrimary: [primaryFill, shiftLightness(primaryFill, away * 0.04), shiftLightness(primaryFill, away * 0.08)],
    line: ensureContrast(c.line, surfaces, AA_UI),
    lineStrong: ensureContrast(c.lineStrong, surfaces, HC_UI),
    control: ensureContrast(c.control, surfaces, HC_UI),
    ...(tone('success', c.onSuccess) as Pick<ThemeColors, 'successText' | 'successFill'>),
    ...(tone('warning', c.onWarning) as Pick<ThemeColors, 'warningText' | 'warningFill'>),
    ...(tone('danger', c.onDanger) as Pick<ThemeColors, 'dangerText' | 'dangerFill'>),
    ...(tone('info', c.onInfo) as Pick<ThemeColors, 'infoText' | 'infoFill'>),
    tabBar: c.surface,
    onIslandMuted: ensureContrast(c.onIslandMuted, [c.island], HC_TEXT),
  };
}

const highContrastCache = new WeakMap<ThemeDefinition, ThemeDefinition>();

// The same preset with the high-contrast overlay applied to both schemes (cached per definition).
export function withContrast(definition: ThemeDefinition, contrast: ContrastLevel = 'standard'): ThemeDefinition {
  if (contrast !== 'high') return definition;
  const hit = highContrastCache.get(definition);
  if (hit) return hit;
  const next = { ...definition, light: highContrastColors(definition.light), dark: highContrastColors(definition.dark) };
  highContrastCache.set(definition, next);
  return next;
}

export function createTheme(input: BrandInput, options: ThemeOptions = {}): ThemeDefinition {
  return withContrast(
    {
      name: input.name,
      label: input.label ?? input.name,
      swatch: input.primary,
      light: build('light', input),
      dark: build('dark', input),
      ...(input.radiusScale !== undefined && input.radiusScale !== 1 ? { radiusScale: input.radiusScale } : {}),
    },
    options.contrast,
  );
}

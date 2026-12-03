import { Platform } from 'react-native';

export type ColorScheme = 'light' | 'dark';

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  giant: 56,
} as const;

export type SpacingToken = keyof typeof spacing;

export const radius = {
  none: 0,
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export type RadiusToken = keyof typeof radius;

export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export type FontWeightToken = keyof typeof fontFamily;

// Bold text (Settings > Accessibility): each weight steps up one, regular jumps to semibold.
export const boldWeight: Record<FontWeightToken, FontWeightToken> = { regular: 'semibold', medium: 'semibold', semibold: 'bold', bold: 'extrabold', extrabold: 'extrabold' };

type TypeStyle = { fontSize: number; lineHeight: number; weight: FontWeightToken; letterSpacing: number };

export const typography = {
  display: { fontSize: 40, lineHeight: 46, weight: 'extrabold', letterSpacing: -1.2 },
  largeTitle: { fontSize: 32, lineHeight: 38, weight: 'extrabold', letterSpacing: -0.8 },
  title1: { fontSize: 26, lineHeight: 32, weight: 'bold', letterSpacing: -0.6 },
  title2: { fontSize: 22, lineHeight: 28, weight: 'bold', letterSpacing: -0.4 },
  title3: { fontSize: 18, lineHeight: 24, weight: 'bold', letterSpacing: -0.2 },
  headline: { fontSize: 16, lineHeight: 22, weight: 'semibold', letterSpacing: -0.1 },
  body: { fontSize: 15, lineHeight: 22, weight: 'regular', letterSpacing: 0 },
  bodyStrong: { fontSize: 15, lineHeight: 22, weight: 'semibold', letterSpacing: 0 },
  callout: { fontSize: 14, lineHeight: 20, weight: 'medium', letterSpacing: 0 },
  subhead: { fontSize: 13, lineHeight: 18, weight: 'medium', letterSpacing: 0 },
  footnote: { fontSize: 12, lineHeight: 16, weight: 'medium', letterSpacing: 0.1 },
  caption: { fontSize: 11, lineHeight: 14, weight: 'semibold', letterSpacing: 0.3 },
  overline: { fontSize: 11, lineHeight: 14, weight: 'bold', letterSpacing: 1.2 },
  button: { fontSize: 16, lineHeight: 20, weight: 'bold', letterSpacing: 0 },
  buttonSmall: { fontSize: 14, lineHeight: 18, weight: 'bold', letterSpacing: 0 },
  numeric: { fontSize: 34, lineHeight: 40, weight: 'extrabold', letterSpacing: -1 },
} as const satisfies Record<string, TypeStyle>;

export type TypographyVariant = keyof typeof typography;

export const shadowColorless = {
  none: { y: 0, blur: 0, opacity: 0, elevation: 0 },
  sm: { y: 1, blur: 3, opacity: 0.06, elevation: 1 },
  md: { y: 6, blur: 16, opacity: 0.08, elevation: 4 },
  lg: { y: 12, blur: 28, opacity: 0.12, elevation: 10 },
  xl: { y: 20, blur: 44, opacity: 0.18, elevation: 18 },
} as const;

export type ShadowToken = keyof typeof shadowColorless;

export const makeShadow = (level: ShadowToken, color: string) => {
  const s = shadowColorless[level];
  if (level === 'none') return {};
  return Platform.select({
    android: { elevation: s.elevation, shadowColor: color },
    web: { boxShadow: `0px ${s.y}px ${s.blur}px rgba(0,0,0,${s.opacity})` },
    default: {
      shadowColor: color,
      shadowOffset: { width: 0, height: s.y },
      shadowOpacity: s.opacity,
      shadowRadius: s.blur / 2,
    },
  });
};

export const zIndex = {
  base: 0,
  raised: 10,
  sticky: 20,
  header: 30,
  tabBar: 40,
  sheet: 50,
  dialog: 60,
  island: 70,
  toast: 80,
} as const;

export const layout = {
  hitSlop: { top: 10, bottom: 10, left: 10, right: 10 },
  minTouch: 44,
  screenGutter: spacing.xl,
  maxContentWidth: 560,
  headerHeight: Platform.select({ ios: 44, default: 64 }) as number,
  largeTitleHeight: 52,
  tabBarHeight: 64,
  sendButtonSize: 60,
  inputHeight: 56,
  buttonHeight: { sm: 40, md: 48, lg: 56 },
  iconSize: { xs: 14, sm: 16, md: 20, lg: 24, xl: 28 },
  avatarSize: { xs: 24, sm: 32, md: 40, lg: 56, xl: 80 },
  borderWidth: 1,
  focusRingWidth: 1.5,
} as const;

export const opacity = { disabled: 0.45, pressed: 0.85, muted: 0.6 } as const;

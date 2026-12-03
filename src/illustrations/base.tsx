import { useId, type ReactNode } from 'react';
import { Platform, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Ellipse, LinearGradient, Stop } from 'react-native-svg';
import { palette as basePalette, type Palette } from './palette';

export type IllustrationProps = {
  width?: number;
  height?: number;
  size?: number;
  palette?: Partial<Palette>;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function usePalette(override?: Partial<Palette>): Palette {
  return override ? { ...basePalette, ...override } : basePalette;
}

export function useIds() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (name: string) => `${name}${uid}`;
}

export function useArt(props: IllustrationProps) {
  return { p: usePalette(props.palette), id: useIds() };
}

type ArtProps = IllustrationProps & { vb: [number, number]; children: ReactNode };

export function Art({ vb, width, height, size, style, accessibilityLabel, children }: ArtProps) {
  const [vw, vh] = vb;
  const w = width ?? size ?? (height ? (height * vw) / vh : vw);
  const h = height ?? (w * vh) / vw;
  return (
    <Svg
      width={w}
      height={h}
      viewBox={`0 0 ${vw} ${vh}`}
      style={style}
      accessible={Platform.OS === 'web' || !accessibilityLabel ? undefined : true}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      // Unlabelled art is decorative: hidden from VoiceOver/TalkBack so it is never a silent stop.
      accessibilityElementsHidden={!accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'auto' : 'no-hide-descendants'}
    >
      {children}
    </Svg>
  );
}

type GradProps = { id: string; from: string; to: string; x1?: number; y1?: number; x2?: number; y2?: number; fromOpacity?: number; toOpacity?: number };

export function Lin({ id, from, to, x1 = 0, y1 = 0, x2 = 1, y2 = 1, fromOpacity = 1, toOpacity = 1 }: GradProps) {
  return (
    <LinearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
      <Stop offset="0" stopColor={from} stopOpacity={fromOpacity} />
      <Stop offset="1" stopColor={to} stopOpacity={toOpacity} />
    </LinearGradient>
  );
}

export function Shadow({ cx, cy, rx, ry, color, opacity = 0.12 }: { cx: number; cy: number; rx: number; ry: number; color: string; opacity?: number }) {
  return <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={color} opacity={opacity} />;
}

export const url = (id: string) => `url(#${id})`;

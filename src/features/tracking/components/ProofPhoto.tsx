import { Camera } from 'lucide-react-native';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { fontFamily, IconLabel, useTheme, withAlpha } from '@/design-system';
import { ParcelBox } from '@/illustrations';

// A doorstep scene (door, lamp, mat, plant) standing in for the courier's hand-over photo.
function Doorstep({ height }: { height: number }) {
  const { colors, illustration: p, isDark } = useTheme();
  const wall = isDark ? colors.elevated : colors.peach;
  const wallLow = isDark ? colors.surface : colors.peachSoft;
  return (
    <Svg width="100%" height={height} viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={wall} />
          <Stop offset="1" stopColor={wallLow} />
        </LinearGradient>
        <RadialGradient id="glow" cx="50%" cy="0%" r="80%">
          <Stop offset="0" stopColor={p.sun} stopOpacity={isDark ? 0.35 : 0.45} />
          <Stop offset="1" stopColor={p.sun} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="door" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={p.charcoalSoft} />
          <Stop offset="1" stopColor={p.charcoal} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={360} height={200} fill="url(#wall)" />
      <Rect x={0} y={168} width={360} height={32} fill={isDark ? colors.sunken : p.stone} />
      <Rect x={0} y={166} width={360} height={4} fill={isDark ? colors.line : p.stoneDeep} />
      <Path d="M70 0H200L250 168H20Z" fill="url(#glow)" />
      <Rect x={94} y={22} width={92} height={146} rx={4} fill={p.stoneDeep} />
      <Rect x={100} y={28} width={80} height={140} rx={3} fill="url(#door)" />
      <Rect x={110} y={40} width={60} height={46} rx={3} fill="none" stroke={p.charcoal} strokeOpacity={0.6} strokeWidth={2} />
      <Rect x={110} y={96} width={60} height={60} rx={3} fill="none" stroke={p.charcoal} strokeOpacity={0.6} strokeWidth={2} />
      <Circle cx={170} cy={100} r={3.5} fill={p.sun} />
      <Rect x={196} y={46} width={22} height={14} rx={3} fill={p.paper} />
      {/* SVG text skips the Text scaling pipeline, so the font token is passed directly; the door plate is art, not copy. */}
      <SvgText x={207} y={57} fontSize={10} fontFamily={fontFamily.bold} textAnchor="middle" fill={p.ink}>
        5C
      </SvgText>
      <G>
        <Rect x={64} y={36} width={10} height={22} rx={3} fill={p.charcoal} />
        <Circle cx={69} cy={50} r={4} fill={p.sun} />
      </G>
      <Ellipse cx={140} cy={182} rx={66} ry={8} fill={p.shadow} opacity={0.16} />
      <Rect x={84} y={170} width={112} height={14} rx={4} fill={p.kraftDeep} />
      <Rect x={90} y={173} width={100} height={8} rx={3} fill={p.kraft} opacity={0.7} />
      <G>
        <Path d="M270 168L276 134H306L312 168Z" fill={p.primaryDeep} />
        <Path d="M291 134C284 112 268 108 262 96M291 134C292 110 300 98 312 92M291 134C290 116 284 104 290 86" stroke={p.mint} strokeWidth={4} strokeLinecap="round" fill="none" />
      </G>
    </Svg>
  );
}

export function ProofPhoto({ caption, height = 180 }: { caption: string; height?: number }) {
  const { colors, spacing, radius, illustration } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Delivery photo of the parcel on the doormat. ${caption}`}
      style={{ height, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.peach }}
    >
      <Doorstep height={height} />
      <View style={{ position: 'absolute', left: '39%', bottom: height * 0.05, transform: [{ translateX: -height * 0.25 }] }}>
        <ParcelBox variant="medium" size={height * 0.5} palette={illustration} accessibilityLabel="" />
      </View>
      <View style={{ position: 'absolute', left: spacing.md, top: spacing.md, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.pill, backgroundColor: withAlpha(colors.island, 0.72) }}>
        <IconLabel icon={Camera} label={caption} variant="caption" color="onIsland" />
      </View>
    </View>
  );
}

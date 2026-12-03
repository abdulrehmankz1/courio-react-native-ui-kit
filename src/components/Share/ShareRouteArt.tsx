import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/design-system';

const W = 296;
const H = 112;
const ROUTE = 'M28 84C70 84 76 34 128 40C172 45 178 82 222 72C246 66 256 46 268 30';

// A stylised route sketch for shared cards; `progress` marks how far along the courier is.
export function ShareRouteArt({ progress = 0.6 }: { progress?: number }) {
  const { colors, radius } = useTheme();
  const t = Math.min(1, Math.max(0, progress));
  return (
    <View style={{ borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.canvas }} accessibilityElementsHidden>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        <Rect x={0} y={0} width={W} height={H} fill={colors.canvas} />
        <Path d="M0 24H296M0 58H296M0 96H296M60 0V112M150 0V112M240 0V112" stroke={colors.line} strokeWidth={6} />
        <Path d={ROUTE} stroke={colors.lineStrong} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray="2 9" />
        <Path d={ROUTE} stroke={colors.primary} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={`${t * 300} 600`} />
        <Circle cx={28} cy={84} r={7} fill={colors.surface} stroke={colors.primary} strokeWidth={3} />
        <Circle cx={268} cy={30} r={8} fill={colors.success} stroke={colors.surface} strokeWidth={3} />
      </Svg>
    </View>
  );
}

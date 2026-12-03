import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Polygon, Stop } from 'react-native-svg';

import { Icon, mix, useTheme, type ThemeColors } from '@/design-system';
import { iconFor } from '@/components';

export type BadgeShape = 'circle' | 'hex' | 'shield' | 'diamond' | 'seal';
export type BadgeTier = 'primary' | 'success' | 'info' | 'warning';

export const badgeStyle: Record<string, { shape: BadgeShape; tier: BadgeTier }> = {
  ac_first: { shape: 'circle', tier: 'warning' },
  ac_cities: { shape: 'hex', tier: 'info' },
  ac_global: { shape: 'shield', tier: 'primary' },
  ac_tipper: { shape: 'seal', tier: 'warning' },
  ac_streak: { shape: 'seal', tier: 'primary' },
  ac_green: { shape: 'hex', tier: 'success' },
  ac_mover: { shape: 'diamond', tier: 'info' },
  ac_referral: { shape: 'shield', tier: 'success' },
};

const seal = Array.from({ length: 24 }, (_, i) => {
  const r = i % 2 === 0 ? 34 : 30;
  const a = (i / 24) * Math.PI * 2;
  return `${(36 + Math.cos(a) * r).toFixed(1)},${(36 + Math.sin(a) * r).toFixed(1)}`;
}).join(' ');

function Shape({ shape, fill, stroke, dashed }: { shape: BadgeShape; fill: string; stroke: string; dashed: boolean }) {
  const props = { fill, stroke, strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeDasharray: dashed ? '5 4' : undefined };
  switch (shape) {
    case 'hex':
      return <Polygon points="36,3 65,19.5 65,52.5 36,69 7,52.5 7,19.5" {...props} />;
    case 'shield':
      return <Path d="M36 3L64 13V36C64 52 52 63 36 69C20 63 8 52 8 36V13Z" {...props} />;
    case 'diamond':
      return <Polygon points="36,4 68,36 36,68 4,36" {...props} />;
    case 'seal':
      return <Polygon points={seal} {...props} />;
    default:
      return <Path d="M36 3a33 33 0 1 0 0.01 0Z" {...props} />;
  }
}

export type BadgeArtProps = { id: string; icon: string; unlocked: boolean; size?: number };

export function BadgeArt({ id, icon, unlocked, size = 72 }: BadgeArtProps) {
  const { colors } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { shape, tier } = badgeStyle[id] ?? { shape: 'circle', tier: 'primary' };
  const base = colors[tier as keyof ThemeColors] as string;
  const light = mix(base, colors.onPrimary, 0.28);
  const deep = mix(base, colors.text, 0.22);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 72 72">
        <Defs>
          <LinearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={light} />
            <Stop offset="1" stopColor={deep} />
          </LinearGradient>
        </Defs>
        {unlocked ? (
          <Shape shape={shape} fill={`url(#g${uid})`} stroke={deep} dashed={false} />
        ) : (
          <Shape shape={shape} fill={colors.sunken} stroke={colors.lineStrong} dashed />
        )}
      </Svg>
      <View style={{ position: 'absolute' }}>
        <Icon icon={iconFor(icon)} size={size * 0.42} color={unlocked ? 'onPrimary' : 'textSubtle'} />
      </View>
    </View>
  );
}

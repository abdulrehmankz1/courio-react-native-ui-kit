import { Warehouse } from 'lucide-react-native';
import { View } from 'react-native';

import { MapAnchor } from '@/components/Map';
import { Icon, PressableScale, Text, useTheme } from '@/design-system';

const W = 210;
const H = 70;
const DOT = 22;

export type OriginMarkerProps = { x: number; y: number; title: string; caption: string; onPress?: () => void };

export function OriginMarker({ x, y, title, caption, onPress }: OriginMarkerProps) {
  const { colors, spacing, radius, shadow, layout } = useTheme();
  return (
    <MapAnchor x={x} y={y} width={W} height={H} origin={{ x: W / 2, y: H - DOT / 2 }}>
      <PressableScale
        onPress={onPress}
        disabled={!onPress}
        haptic="selection"
        accessibilityLabel={`${title}, ${caption}`}
        accessibilityHint={onPress ? 'Moves the map to where the trip started' : undefined}
        style={{ width: W, height: H }}
        contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}
      >
        <View
          style={{
            maxWidth: W,
            paddingHorizontal: spacing.sm + 2,
            paddingVertical: spacing.xs,
            borderRadius: radius.pill,
            backgroundColor: colors.surface,
            borderWidth: layout.borderWidth,
            borderColor: colors.line,
            marginBottom: spacing.xs,
            ...shadow('sm'),
          }}
        >
          <Text variant="caption" numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {title} · <Text variant="caption" color="textMuted">{caption}</Text>
          </Text>
        </View>
        <View style={{ width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: colors.text, borderWidth: 2, borderColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow('sm') }}>
          <Icon icon={Warehouse} size={12} color="textInverse" />
        </View>
      </PressableScale>
    </MapAnchor>
  );
}

import { FileUp } from 'lucide-react-native';
import Svg, { Rect } from 'react-native-svg';
import { useState } from 'react';
import { View } from 'react-native';

import { Icon, PressableScale, Text, useTheme } from '@/design-system';

export type DropZoneProps = { onPick: () => void; title: string; hint: string };

export function DropZone({ onPick, title, hint }: DropZoneProps) {
  const { colors, spacing, radius } = useTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });
  return (
    <PressableScale radius={radius.xl} onPress={onPick} haptic="light" scaleTo={0.98} accessibilityLabel={`${title}. ${hint}`} accessibilityHint="Adds a sample file in this demo">
      <View
        onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxxl, paddingHorizontal: spacing.xl, borderRadius: radius.xl, backgroundColor: colors.peachSoft }}
      >
        {size.w > 0 ? (
          <Svg width={size.w} height={size.h} style={{ position: 'absolute', top: 0, left: 0 }} pointerEvents="none">
            <Rect x={1.5} y={1.5} width={size.w - 3} height={size.h - 3} rx={radius.xl} fill="none" stroke={colors.primaryStrong} strokeWidth={1.5} strokeDasharray="7 7" opacity={0.7} />
          </Svg>
        ) : null}
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primaryFill, alignItems: 'center', justifyContent: 'center' }}>
          <Icon icon={FileUp} size="lg" color="onPrimary" />
        </View>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text variant="title3" align="center">
            {title}
          </Text>
          <Text variant="subhead" color="textMuted" align="center">
            {hint}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}

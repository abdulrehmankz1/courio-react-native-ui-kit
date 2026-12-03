import { ArrowDownUp } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Card, Divider, IconButton, PressableScale, Text, useTheme } from '@/design-system';
import { useEntering, useSpringValue, useTimingValue } from '@/motion';
import type { Address } from '@/services';

type FieldProps = { kind: 'pickup' | 'drop'; address: Address | null; onPress: () => void; error?: boolean };

function RouteField({ kind, address, onPress, error }: FieldProps) {
  const { spacing, radius } = useTheme();
  const entering = useEntering();
  const caption = kind === 'pickup' ? 'Pickup' : 'Drop-off';
  return (
    <PressableScale radius={radius.md}
      onPress={onPress}
      scaleTo={0.98}
      haptic="selection"
      accessibilityLabel={`${caption}: ${address ? `${address.label}, ${address.line1}` : 'not set'}`}
      accessibilityHint="Opens your saved places"
      contentStyle={{ minHeight: 64, justifyContent: 'center', paddingVertical: spacing.sm }}
    >
      <Text variant="overline" color={error ? 'danger' : 'textSubtle'} uppercase>
        {caption}
      </Text>
      <Animated.View key={address?.id ?? 'empty'} entering={entering(0, kind === 'pickup' ? 'fadeDown' : 'fadeUp')}>
        {address ? (
          <>
            <Text variant="bodyStrong" numberOfLines={1}>
              {address.label}
            </Text>
            <Text variant="footnote" color="textMuted" numberOfLines={1}>
              {address.line1}, {address.city}
            </Text>
          </>
        ) : (
          <Text variant="body" color={error ? 'danger' : 'textMuted'}>
            {kind === 'pickup' ? 'Where should we collect it?' : 'Where is it going?'}
          </Text>
        )}
      </Animated.View>
    </PressableScale>
  );
}

function RouteLine({ complete }: { complete: boolean }) {
  const { colors } = useTheme();
  const fill = useTimingValue(complete ? 1 : 0, 'slower');
  const line = useAnimatedStyle(() => ({ transform: [{ scaleY: fill.value }] }));
  return (
    <View style={{ alignItems: 'center', paddingVertical: 26, width: 16 }}>
      <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 4, borderColor: colors.success, backgroundColor: colors.surface }} />
      <View style={{ flex: 1, width: 2, marginVertical: 4, borderRadius: 1, backgroundColor: colors.line, overflow: 'hidden' }}>
        <Animated.View style={[{ flex: 1, backgroundColor: colors.primaryStrong, transformOrigin: 'top' }, line]} />
      </View>
      <View style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: colors.primaryStrong }} />
    </View>
  );
}

export type RouteFieldsProps = {
  pickup: Address | null;
  drop: Address | null;
  onPickPickup: () => void;
  onPickDrop: () => void;
  onSwap: () => void;
  error?: 'pickup' | 'drop' | null;
};

export function RouteFields({ pickup, drop, onPickPickup, onPickDrop, onSwap, error }: RouteFieldsProps) {
  const { spacing } = useTheme();
  const [turns, setTurns] = useState(0);
  const rotation = useSpringValue(turns * 180, 'bouncy');
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));
  return (
    <Card padding="lg" radius="xl">
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <RouteLine complete={!!pickup && !!drop} />
        <View style={{ flex: 1 }}>
          <RouteField kind="pickup" address={pickup} onPress={onPickPickup} error={error === 'pickup'} />
          <Divider spacing="xs" />
          <RouteField kind="drop" address={drop} onPress={onPickDrop} error={error === 'drop'} />
        </View>
        {pickup || drop ? (
          <View style={{ justifyContent: 'center' }}>
            <Animated.View style={spin}>
              <IconButton
                icon={ArrowDownUp}
                label="Swap pickup and drop-off"
                variant="tonal"
                onPress={() => {
                  setTurns((t) => t + 1);
                  onSwap();
                }}
              />
            </Animated.View>
          </View>
        ) : null}
      </View>
    </Card>
  );
}

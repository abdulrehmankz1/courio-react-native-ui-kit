import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Icon, PressableScale, Text, useTheme, useThemePreset, type ThemeDefinition } from '@/design-system';
import { useSpringValue } from '@/motion';

const SIZE = 52;

function Swatch({ definition, selected, onPress }: { definition: ThemeDefinition; selected: boolean; onPress: () => void }) {
  const { colors, spacing, radius } = useTheme();
  const t = useSpringValue(selected ? 1 : 0, 'bouncy');
  const ring = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scale: 0.8 + t.value * 0.2 }] }));
  const check = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scale: t.value }] }));
  return (
    <PressableScale radius={radius.lg} onPress={onPress} haptic="selection" style={{ flex: 1 }} accessibilityRole="radio" accessibilityState={{ selected }} accessibilityLabel={`${definition.label} theme`}>
      <View style={{ alignItems: 'center', gap: spacing.sm }}>
        <View style={{ width: SIZE + 12, height: SIZE + 12, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={[{ position: 'absolute', width: SIZE + 12, height: SIZE + 12, borderRadius: (SIZE + 12) / 2, borderWidth: 2, borderColor: colors.primaryStrong }, ring]} />
          <View style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2, overflow: 'hidden', flexDirection: 'row', borderWidth: 1, borderColor: colors.line }}>
            <View style={{ flex: 1, backgroundColor: definition.light.primary }} />
            <View style={{ flex: 1, backgroundColor: definition.dark.primary }} />
          </View>
          <Animated.View style={[{ position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }, check]}>
            <Icon icon={Check} size={14} color="text" strokeWidth={3} />
          </Animated.View>
        </View>
        <Text variant="footnote" weight={selected ? 'bold' : 'medium'} color={selected ? 'text' : 'textMuted'}>
          {definition.label}
        </Text>
      </View>
    </PressableScale>
  );
}

export function PresetSwatches() {
  const { preset, setPreset, presets } = useThemePreset();
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row' }}>
      {presets.map((p) => (
        <Swatch key={p.name} definition={p} selected={p.name === preset} onPress={() => setPreset(p.name)} />
      ))}
    </View>
  );
}

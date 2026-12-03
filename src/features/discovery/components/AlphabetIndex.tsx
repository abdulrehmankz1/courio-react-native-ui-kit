import { useState } from 'react';
import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Text, useTheme } from '@/design-system';
import { haptic, useEntering, useExiting } from '@/motion';

const ITEM = 18;

export type AlphabetIndexProps = { letters: readonly string[]; onSelect: (letter: string) => void };

export function AlphabetIndex({ letters, onSelect }: AlphabetIndexProps) {
  const { colors, spacing, radius, shadow } = useTheme();
  const entering = useEntering();
  const exiting = useExiting();
  const [active, setActive] = useState<string | null>(null);

  const pick = (i: number) => {
    const letter = letters[Math.max(0, Math.min(letters.length - 1, i))];
    if (!letter || letter === active) return;
    setActive(letter);
    haptic('selection');
    onSelect(letter);
  };

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (e) => scheduleOnRN(pick, Math.floor((e.y - spacing.xs) / ITEM)),
    onUpdate: (e) => scheduleOnRN(pick, Math.floor((e.y - spacing.xs) / ITEM)),
    onFinalize: () => scheduleOnRN(setActive, null),
  });

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {active ? (
        <Animated.View entering={entering(0, 'zoom')} exiting={exiting} style={{ width: 56, height: 56, borderRadius: radius.lg, marginEnd: spacing.sm, backgroundColor: colors.primaryFill, alignItems: 'center', justifyContent: 'center', ...shadow('lg') }}>
          <Text variant="title1" color="onPrimary">
            {active}
          </Text>
        </Animated.View>
      ) : null}
      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Jump to letter"
          accessibilityActions={letters.map((l) => ({ name: `letter_${l}`, label: l }))}
          onAccessibilityAction={(e) => onSelect(e.nativeEvent.actionName.replace('letter_', ''))}
          style={{ paddingVertical: spacing.xs, paddingHorizontal: spacing.xxs, borderRadius: radius.pill, backgroundColor: active ? colors.primarySoft : 'transparent' }}
        >
          {letters.map((l) => (
            <View key={l} style={{ height: ITEM, width: 16, alignItems: 'center', justifyContent: 'center' }}>
              <Text variant="caption" color={active === l ? 'primary' : 'textMuted'} maxFontSizeMultiplier={1}>
                {l}
              </Text>
            </View>
          ))}
        </View>
      </GestureDetector>
    </View>
  );
}

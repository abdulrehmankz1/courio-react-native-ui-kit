import { View } from 'react-native';

import { PRESS_GUARD_MS, PressableScale, Text, useTheme } from '@/design-system';

export type AuthPromptProps = { question: string; action: string; onPress: () => void };

export function AuthPrompt({ question, action, onPress }: AuthPromptProps) {
  const { layout, radius, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
      <Text variant="callout" color="textMuted">
        {question}{' '}
      </Text>
      <PressableScale accessibilityRole="link" onPress={onPress} haptic="selection" pressGuardMs={PRESS_GUARD_MS} hitSlop={layout.hitSlop} contentStyle={{ minHeight: layout.minTouch, justifyContent: 'center', paddingHorizontal: spacing.xs, borderRadius: radius.pill }}>
        <Text variant="callout" weight="bold" color="primary">
          {action}
        </Text>
      </PressableScale>
    </View>
  );
}

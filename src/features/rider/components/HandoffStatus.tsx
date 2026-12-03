import { Clock, DoorOpen, Hourglass, Send } from 'lucide-react-native';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon, Text, useTheme, IconLabel } from '@/design-system';
import { useEntering } from '@/motion';
import { formatTimer } from '@/services';

import type { HandoffState } from '../hooks/use-handoff';
import { handoffCopy } from '../logic';

export function HandoffStatus({ handoff }: { handoff: Pick<HandoffState, 'phase' | 'extraMinutes' | 'waited' | 'remaining'> }) {
  const { colors, spacing, radius } = useTheme();
  const entering = useEntering();
  const { phase } = handoff;
  if (phase === 'idle' || phase === 'completed') return null;
  const copy = handoffCopy(phase, handoff.extraMinutes);
  const tone = { success: [colors.successSoft, colors.success], warning: [colors.warningSoft, colors.warning], info: [colors.infoSoft, colors.info] }[copy.tone];
  const icon = phase === 'coming' ? DoorOpen : phase === 'needsTime' ? Hourglass : Send;
  const clock = phase === 'needsTime' ? `${formatTimer(handoff.remaining)} left` : `Waiting ${formatTimer(handoff.waited)}`;
  return (
    <Animated.View
      key={phase}
      entering={entering(0, 'zoom')}
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={`${copy.title}. ${clock}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, backgroundColor: tone[0] }}
    >
      <Icon icon={icon} tint={tone[1]} size="lg" />
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{copy.title}</Text>
        <IconLabel icon={Clock} label={clock} variant="footnote" color="textMuted" tabular />
      </View>
    </Animated.View>
  );
}

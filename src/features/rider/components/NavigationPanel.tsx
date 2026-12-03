import { MessageCircle, Phone, TriangleAlert } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, IconButton, ProgressBar, Tag, Text, useScreenInsets, useTheme } from '@/design-system';
import { formatDistance, formatDuration } from '@/services';

import type { JobContact } from '../job-contact';

export type NavigationPanelProps = {
  stageLabel: string;
  tone: 'primary' | 'success';
  place: string;
  address: string;
  minutes: number;
  km: number;
  fraction: number;
  onSkip: () => void;
  contact: JobContact;
};

export function NavigationPanel({ stageLabel, tone, place, address, minutes, km, fraction, onSkip, contact }: NavigationPanelProps) {
  const { colors, spacing, radius, layout, shadow } = useTheme();
  const insets = useScreenInsets();
  return (
    <View
      style={[
        {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          gap: spacing.lg,
          padding: layout.screenGutter,
          paddingBottom: Math.max(insets.bottom, layout.screenGutter) + spacing.sm,
          borderTopLeftRadius: radius.xl,
          borderTopRightRadius: radius.xl,
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderColor: colors.line,
        },
        shadow('xl'),
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Tag label={stageLabel} tone={tone} />
          <Text variant="title3" numberOfLines={1}>
            {place}
          </Text>
          <Text variant="subhead" color="textMuted" numberOfLines={2}>
            {address}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }} accessible accessibilityLabel={`${formatDuration(minutes)}, ${formatDistance(km)} left`}>
          <Text variant="title1" tabular>
            {formatDuration(minutes)}
          </Text>
          <Text variant="footnote" color="textMuted" tabular>
            {`${formatDistance(km)} left`}
          </Text>
        </View>
      </View>
      <ProgressBar value={fraction} tone={tone} accessibilityLabel="Leg progress" />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <IconButton icon={Phone} label="Call customer" variant="tonal" onPress={contact.call} />
        <IconButton icon={MessageCircle} label="Message customer" variant="tonal" onPress={contact.message} />
        <IconButton icon={TriangleAlert} label="Report a problem" variant="tonal" onPress={contact.report} />
      </View>
      <Button label="Simulate arrival" variant="ghost" size="sm" onPress={onSkip} />
    </View>
  );
}

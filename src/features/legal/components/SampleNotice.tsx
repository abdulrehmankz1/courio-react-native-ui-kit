import { TriangleAlert } from 'lucide-react-native';
import { View } from 'react-native';

import { Card, IconLabel, Text, useTheme } from '@/design-system';

export type SampleNoticeProps = { title?: string; message?: string };

export function SampleNotice({ title = 'Sample document — replace with your own legal text before shipping', message = 'This template ships with the Courio kit. It is not legal advice; have a lawyer review the text for your company and markets.' }: SampleNoticeProps) {
  const { spacing } = useTheme();
  return (
    <Card variant="peach" padding="md">
      <View style={{ gap: spacing.xs }} accessible accessibilityRole="alert" accessibilityLabel={`${title}. ${message}`}>
        <IconLabel icon={TriangleAlert} iconColor="warning" label={title} variant="subhead" weight="bold" align="start" />
        <Text variant="footnote" color="textMuted">
          {message}
        </Text>
      </View>
    </Card>
  );
}

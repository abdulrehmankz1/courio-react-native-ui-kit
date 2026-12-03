import { ShieldCheck } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Avatar, IconLabel, Text, useTheme } from '@/design-system';

export type ThreadIntroProps = { name: string; uri?: string; caption: string; note: string; showName?: boolean; children?: ReactNode };

// `showName={false}` when the header already shows the participant, which keeps the intro short.
export function ThreadIntro({ name, uri, caption, note, showName = true, children }: ThreadIntroProps) {
  const { spacing } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: spacing.xs, paddingTop: spacing.lg, paddingBottom: spacing.sm }}>
      <Avatar name={name} uri={uri} size={showName ? 'lg' : 'md'} status="online" />
      {showName ? (
        <Text variant="headline" align="center" style={{ marginTop: spacing.xs }}>
          {name}
        </Text>
      ) : null}
      <Text variant="subhead" color="textMuted" align="center">
        {caption}
      </Text>
      <IconLabel icon={ShieldCheck} label={note} variant="caption" color="textSubtle" justify="center" style={{ marginTop: spacing.xs }} />
      {children}
    </View>
  );
}

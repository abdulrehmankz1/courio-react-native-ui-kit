import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Screen, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';

export type SystemStateLayoutProps = { art: ReactNode; eyebrow: string; title: string; message: string; children?: ReactNode; footer: ReactNode; dismissible?: boolean };

export function SystemStateLayout({ art, eyebrow, title, message, children, footer, dismissible = true }: SystemStateLayoutProps) {
  const { spacing } = useTheme();
  return (
    <Screen background="hero" header={dismissible ? undefined : { back: false }} footer={footer} contentStyle={{ justifyContent: 'center', paddingBottom: spacing.huge }}>
      <StaggerItem index={0} preset="zoom" style={{ alignItems: 'center', paddingBottom: spacing.lg }}>
        {art}
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.sm }}>
        <Text variant="overline" color="primary" uppercase>
          {eyebrow}
        </Text>
        <Text variant="title1">{title}</Text>
        <Text variant="body" color="textMuted">
          {message}
        </Text>
      </StaggerItem>
      {children ? (
        <StaggerItem index={2}>
          <View style={{ gap: spacing.md }}>{children}</View>
        </StaggerItem>
      ) : null}
    </Screen>
  );
}

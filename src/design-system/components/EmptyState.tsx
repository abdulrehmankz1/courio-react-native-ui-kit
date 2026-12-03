import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { StaggerItem } from '@/motion';

import { useTheme } from '../theme';
import { Button } from './Button';
import { Icon } from './Icon';
import { Text } from './Text';

type Action = { label: string; onPress: () => void };

export type EmptyStateProps = {
  title: string;
  message?: string;
  illustration?: ReactNode;
  icon?: LucideIcon;
  action?: Action;
  secondaryAction?: Action;
  compact?: boolean;
};

export function EmptyState({ title, message, illustration, icon, action, secondaryAction, compact }: EmptyStateProps) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: spacing.xxl, paddingVertical: compact ? spacing.xxl : spacing.giant, gap: spacing.lg }}>
      <StaggerItem index={0} preset="zoom">
        {illustration ??
          (icon ? (
            <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' }}>
              <Icon icon={icon} size={36} color="primary" strokeWidth={1.75} />
            </View>
          ) : null)}
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.sm, alignItems: 'center' }}>
        <Text variant="title3" align="center">
          {title}
        </Text>
        {message ? (
          <Text variant="body" color="textMuted" align="center" style={{ maxWidth: 320 }}>
            {message}
          </Text>
        ) : null}
      </StaggerItem>
      {action || secondaryAction ? (
        <StaggerItem index={2} style={{ alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.sm }}>
          {action ? <Button label={action.label} onPress={action.onPress} /> : null}
          {secondaryAction ? <Button label={secondaryAction.label} onPress={secondaryAction.onPress} variant="ghost" /> : null}
        </StaggerItem>
      ) : null}
    </View>
  );
}

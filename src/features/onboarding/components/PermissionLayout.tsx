import type { LucideIcon } from 'lucide-react-native';
import { useRef, type ReactNode } from 'react';
import { View, type HostInstance } from 'react-native';

import { useScreenHeadingFocus } from '@/accessibility';
import { Button, Icon, Screen, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';

export type PermissionPoint = { icon: LucideIcon; title: string; text: string };

export type PermissionLayoutProps = {
  art: ReactNode;
  title: string;
  message: string;
  points: readonly PermissionPoint[];
  allowLabel: string;
  onAllow: () => void;
  onSkip: () => void;
  footnote?: string;
};

export function PermissionLayout({ art, title, message, points, allowLabel, onAllow, onSkip, footnote }: PermissionLayoutProps) {
  const { colors, spacing, radius } = useTheme();
  const heading = useRef<HostInstance>(null);
  useScreenHeadingFocus(heading);
  return (
    <Screen
      background="hero"
      header={{ back: true }}
      footer={
        <>
          <Button label={allowLabel} onPress={onAllow} />
          <Button label="Not now" variant="ghost" onPress={onSkip} />
        </>
      }
    >
      <View style={{ alignItems: 'center', paddingTop: spacing.sm }}>{art}</View>
      <StaggerItem index={1} style={{ gap: spacing.sm }}>
        <Text ref={heading} variant="title1">
          {title}
        </Text>
        <Text variant="body" color="textMuted">
          {message}
        </Text>
      </StaggerItem>
      <View style={{ gap: spacing.lg, paddingTop: spacing.xs }}>
        {points.map((p, i) => (
          <StaggerItem key={p.title} index={i + 2} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
            <View style={{ width: 40, height: 40, borderRadius: radius.sm, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' }}>
              <Icon icon={p.icon} size="md" color="primary" />
            </View>
            <View style={{ flex: 1, gap: spacing.xxs }}>
              <Text variant="bodyStrong">{p.title}</Text>
              <Text variant="subhead" color="textMuted">
                {p.text}
              </Text>
            </View>
          </StaggerItem>
        ))}
      </View>
      {footnote ? (
        <Text variant="footnote" color="textSubtle">
          {footnote}
        </Text>
      ) : null}
    </Screen>
  );
}

import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Screen, Stepper, Text, useTheme, type ScreenBackground } from '@/design-system';
import { StaggerItem } from '@/motion';

export type FlowScreenProps = {
  title: string;
  subtitle?: ReactNode;
  art?: ReactNode;
  steps?: readonly string[];
  step?: number;
  headerRight?: ReactNode;
  back?: boolean;
  align?: 'start' | 'center';
  centered?: boolean;
  background?: ScreenBackground;
  children?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
};

// Auth stack rule: transparent back-only header, fixed stepper slot, H1 in the body, actions attached to the content; art screens centre optically.
export function FlowScreen({ title, subtitle, art, steps, step = 0, headerRight, back = true, align = 'start', centered, background, children, actions, footer }: FlowScreenProps) {
  const { spacing } = useTheme();
  const center = centered ?? !!art;
  return (
    <Screen background={background} header={{ back, right: headerRight, variant: 'transparent' }} footer={footer}>
      {steps ? <Stepper steps={steps} current={step} showLabels /> : null}
      <View style={{ flex: 1, justifyContent: center ? 'center' : 'flex-start', gap: spacing.xl, paddingTop: steps || center ? spacing.lg : spacing.xxl, paddingBottom: center ? spacing.huge : spacing.none }}>
        {art ? (
          <StaggerItem index={0} preset="zoom" style={{ alignItems: 'center' }}>
            {art}
          </StaggerItem>
        ) : null}
        <StaggerItem index={1} style={{ gap: spacing.sm }}>
          <Text variant="title1" align={align === 'center' ? 'center' : undefined}>
            {title}
          </Text>
          {subtitle ? (
            <Text variant="body" color="textMuted" align={align === 'center' ? 'center' : undefined}>
              {subtitle}
            </Text>
          ) : null}
        </StaggerItem>
        {children}
        {actions ? (
          <StaggerItem index={4} style={{ gap: spacing.sm }}>
            {actions}
          </StaggerItem>
        ) : null}
      </View>
    </Screen>
  );
}

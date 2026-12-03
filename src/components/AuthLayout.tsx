import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Header, Screen, Text, useScreenInsets, useTheme, type HeaderProps } from '@/design-system';
import { springs, StaggerItem, useMotionOrNone, useReduceMotionMode } from '@/motion';

export type AuthLayoutProps = {
  title: string;
  subtitle?: string;
  brand?: ReactNode;
  art?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  header?: Omit<HeaderProps, 'transparent'>;
  heroHeight?: number;
};

export function AuthLayout({ title, subtitle, brand, art, children, footer, header, heroHeight = 260 }: AuthLayoutProps) {
  const { colors, spacing, radius, shadow, layout } = useTheme();
  const insets = useScreenInsets();
  const mode = useReduceMotionMode();
  const motion = useMotionOrNone();
  return (
    <Screen background="peach" scroll={false} padded={false} keyboard={false} safeTop={false} safeBottom={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
          {header ? <Header {...header} transparent /> : <View style={{ height: insets.top }} />}
          <View style={{ minHeight: heroHeight, paddingHorizontal: layout.screenGutter, paddingTop: spacing.md }}>
            {brand ? <StaggerItem index={0}>{brand}</StaggerItem> : null}
            {art ? (
              <StaggerItem index={1} preset="fade" style={{ flex: 1, alignItems: 'flex-end', justifyContent: 'flex-end' }}>
                {art}
              </StaggerItem>
            ) : null}
          </View>
          <Animated.View
            entering={motion(FadeInDown.springify().damping(springs.sheet.damping).stiffness(springs.sheet.stiffness).reduceMotion(mode))}
            style={{
              flexGrow: 1,
              backgroundColor: colors.surface,
              borderTopLeftRadius: radius.xl + 4,
              borderTopRightRadius: radius.xl + 4,
              paddingHorizontal: layout.screenGutter,
              paddingTop: spacing.xxl,
              paddingBottom: insets.bottom + spacing.xl,
              gap: spacing.xl,
              ...shadow('lg'),
            }}
          >
            <View style={{ gap: spacing.xs }}>
              <Text variant="title1">{title}</Text>
              {subtitle ? (
                <Text variant="body" color="textMuted">
                  {subtitle}
                </Text>
              ) : null}
            </View>
            <View style={{ gap: spacing.lg }}>{children}</View>
            {footer ? <View style={{ gap: spacing.md, marginTop: 'auto' }}>{footer}</View> : null}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

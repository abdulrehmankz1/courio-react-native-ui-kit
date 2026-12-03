import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { tabBarClearance, useScreenInsets } from '../safe-area';
import { useTheme } from '../theme';
import { layout } from '../tokens';

export type StickyFooterProps = {
  children: ReactNode;
  floating?: boolean;
  bordered?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function StickyFooter({ children, floating, bordered = true, style }: StickyFooterProps) {
  const { colors, spacing } = useTheme();
  const { bottom, left, right, tabBar } = useScreenInsets();
  return (
    <View
      testID="sticky-footer"
      style={[
        {
          paddingLeft: layout.screenGutter + left,
          paddingRight: layout.screenGutter + right,
          paddingTop: spacing.md,
          paddingBottom: Math.max(bottom, spacing.md) + (bottom > 0 ? spacing.xs : 0) + tabBarClearance(tabBar),
          gap: spacing.sm,
          backgroundColor: floating ? 'transparent' : colors.canvas,
          borderTopWidth: bordered && !floating ? StyleSheet.hairlineWidth : 0,
          borderTopColor: colors.line,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

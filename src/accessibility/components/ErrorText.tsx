import { useEffect } from 'react';
import { Platform, type StyleProp, type TextStyle } from 'react-native';

import { Text } from '@/design-system';

import { announce } from '../announce';

export type ErrorTextProps = {
  children: string;
  field?: string;
  style?: StyleProp<TextStyle>;
  variant?: 'footnote' | 'subhead' | 'body';
  align?: TextStyle['textAlign'];
  // Off for text that ticks (countdowns): the caller announces a stable sentence once instead.
  live?: boolean;
};

// Form error line: spoken as it appears (Android live region, VoiceOver announcement).
export function ErrorText({ children, field, style, variant = 'footnote', align, live = true }: ErrorTextProps) {
  useEffect(() => {
    if (live && Platform.OS === 'ios') announce(field ? `${field}: ${children}` : children, { priority: 'high' });
  }, [children, field, live]);
  return (
    <Text variant={variant} color="danger" align={align} accessibilityRole="alert" accessibilityLiveRegion={live ? 'assertive' : 'none'} style={style}>
      {children}
    </Text>
  );
}

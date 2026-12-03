import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Button, Divider, PressableScale, Text, useTheme } from '@/design-system';
import { AppleGlyph, GoogleGlyph } from '@/illustrations';

export type SocialProvider = 'apple' | 'google';

function AppleMark() {
  return <AppleGlyph color={useTheme().colors.text} />;
}

function GoogleMark() {
  return <GoogleGlyph color={useTheme().colors.text} />;
}

// `dividerPlacement="below"` leads with the providers and hands over to the form underneath.
export type SocialAuthButtonsProps = { onSelect: (provider: SocialProvider) => void; label?: string; disabled?: boolean; compact?: boolean; dividerPlacement?: 'above' | 'below' };

function RoundSocial({ label, onPress, disabled, children }: { label: string; onPress: () => void; disabled?: boolean; children: ReactNode }) {
  const { colors, layout } = useTheme();
  const d = layout.buttonHeight.md;
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      radius={d / 2}
      accessibilityLabel={label}
      contentStyle={{ width: d, height: d, borderRadius: d / 2, borderWidth: layout.borderWidth, borderColor: colors.lineStrong, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}
    >
      {children}
    </PressableScale>
  );
}

export function SocialAuthButtons({ onSelect, label = 'Or continue with', disabled, compact, dividerPlacement = 'above' }: SocialAuthButtonsProps) {
  const { spacing } = useTheme();
  if (compact)
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Text variant="subhead" color="textMuted" style={{ flex: 1 }}>
          {label}
        </Text>
        <RoundSocial label="Continue with Apple" onPress={() => onSelect('apple')} disabled={disabled}>
          <AppleMark />
        </RoundSocial>
        <RoundSocial label="Continue with Google" onPress={() => onSelect('google')} disabled={disabled}>
          <GoogleMark />
        </RoundSocial>
      </View>
    );
  return (
    <View style={{ gap: spacing.lg }}>
      {dividerPlacement === 'above' ? <Divider label={label} /> : null}
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Button label="Apple" variant="social" size="md" leading={<AppleMark />} disabled={disabled} accessibilityLabel="Continue with Apple" onPress={() => onSelect('apple')} style={{ flex: 1 }} />
        <Button label="Google" variant="social" size="md" leading={<GoogleMark />} disabled={disabled} accessibilityLabel="Continue with Google" onPress={() => onSelect('google')} style={{ flex: 1 }} />
      </View>
      {dividerPlacement === 'below' ? <Divider label={label} /> : null}
    </View>
  );
}

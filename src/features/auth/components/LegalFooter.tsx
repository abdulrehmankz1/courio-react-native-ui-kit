import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { PressableScale, PRESS_GUARD_MS, Text, useTheme } from '@/design-system';

function FooterLink({ label, href }: { label: string; href: Href }) {
  const { spacing, layout, radius } = useTheme();
  return (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={`Read the ${label}`}
      haptic="selection"
      pressGuardMs={PRESS_GUARD_MS}
      onPress={() => router.push(href)}
      contentStyle={{ minHeight: layout.minTouch, justifyContent: 'center', paddingHorizontal: spacing.sm, borderRadius: radius.pill }}
    >
      <Text variant="footnote" weight="bold" color="primary">
        {label}
      </Text>
    </PressableScale>
  );
}

export function LegalFooter() {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text variant="footnote" color="textSubtle" align="center">
        By continuing you agree to the
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        <FooterLink label="Terms of Service" href="/legal/terms" />
        <Text variant="footnote" color="textSubtle" importantForAccessibility="no" accessibilityElementsHidden>
          and
        </Text>
        <FooterLink label="Privacy Policy" href="/legal/privacy" />
      </View>
    </View>
  );
}

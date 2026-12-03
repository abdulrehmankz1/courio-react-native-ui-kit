import { router } from 'expo-router';
import { useRef, useState } from 'react';
import type { HostInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useScreenHeadingFocus } from '@/accessibility';
import { LanguagePicker } from '@/components';
import { Button, Screen, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { useOnboardingStore } from '@/store';

export function LanguageScreen() {
  const { spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const saved = useOnboardingStore((s) => s.languageCode);
  const setLanguage = useOnboardingStore((s) => s.setLanguage);
  const [code, setCode] = useState(saved);
  const heading = useRef<HostInstance>(null);
  useScreenHeadingFocus(heading);

  const proceed = () => {
    setLanguage(code);
    router.push('/intro');
  };

  return (
    <Screen footer={<Button label="Continue" onPress={proceed} />} contentStyle={{ paddingTop: insets.top + spacing.xxxl }}>
      <StaggerItem index={0} style={{ gap: spacing.sm }}>
        <Text ref={heading} variant="largeTitle">
          Choose your language
        </Text>
        <Text variant="body" color="textMuted">
          You can change it later in Settings.
        </Text>
      </StaggerItem>
      <LanguagePicker value={code} onSelect={(l) => setCode(l.code)} />
    </Screen>
  );
}

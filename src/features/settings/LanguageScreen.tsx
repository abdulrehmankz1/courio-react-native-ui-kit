import { LanguagePicker } from '@/components';
import { Screen, Text, toast } from '@/design-system';
import { isRtlLanguage, translate, useT } from '@/i18n';
import { useOnboardingStore } from '@/store';

export function LanguageScreen() {
  const code = useOnboardingStore((s) => s.languageCode);
  const setLanguage = useOnboardingStore((s) => s.setLanguage);
  const t = useT();
  return (
    <Screen header={{ title: t('language.title'), variant: 'large', back: true }} gap="lg">
      <LanguagePicker
        value={code}
        onSelect={(l) => {
          if (l.code === code) return;
          setLanguage(l.code);
          toast.success(translate(l.code, 'language.applied'), isRtlLanguage(l.code) ? `${l.nativeName} · right to left` : l.nativeName);
        }}
      />
      <Text variant="footnote" color="textMuted">
        {t('language.footnote')}
      </Text>
    </Screen>
  );
}

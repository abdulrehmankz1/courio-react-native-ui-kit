import { Search, SearchX } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Input, useTheme } from '@/design-system';
import { useT } from '@/i18n';
import { StaggerItem } from '@/motion';
import { getLanguages, useService, type Language } from '@/services';

import { AsyncView } from './AsyncView';
import { LanguageOption, LanguageOptionSkeleton } from './LanguageOption';

export const matchesLanguage = (l: Language, q: string) => !q || [l.name, l.nativeName, l.code].some((v) => v.toLowerCase().includes(q));

export type LanguagePickerProps = { value: string; onSelect: (language: Language) => void };

export function LanguagePicker({ value, onSelect }: LanguagePickerProps) {
  const { spacing } = useTheme();
  const t = useT();
  const languages = useService(getLanguages, []);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  return (
    <View style={{ gap: spacing.lg }}>
      <Input leftIcon={Search} placeholder={t('language.search')} value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" accessibilityLabel={t('language.search')} />
      <AsyncView
        state={languages}
        skeleton={
          <View style={{ gap: spacing.sm }} accessibilityLabel="Loading languages" accessibilityRole="progressbar">
            {Array.from({ length: 7 }, (_, i) => (
              <LanguageOptionSkeleton key={i} />
            ))}
          </View>
        }
        isEmpty={(list) => !list.some((l) => matchesLanguage(l, q))}
        empty={{ icon: SearchX, title: `No match for “${query.trim()}”`, message: 'Try the language name in English or in its own script.', action: { label: 'Clear search', onPress: () => setQuery('') } }}
      >
        {(list) => (
          <View style={{ gap: spacing.sm }} accessibilityRole="radiogroup">
            {list
              .filter((l) => matchesLanguage(l, q))
              .map((l, i) => (
                <StaggerItem key={l.code} index={i}>
                  <LanguageOption language={l} selected={l.code === value} onPress={() => onSelect(l)} />
                </StaggerItem>
              ))}
          </View>
        )}
      </AsyncView>
    </View>
  );
}

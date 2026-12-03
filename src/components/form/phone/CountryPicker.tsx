import { Check, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';

import { BottomSheet, Icon, Input, PressableScale, Text, useLtrRun, useTheme } from '@/design-system';
import { findPhoneCountry, phoneCountries, searchPhoneCountries, type PhoneCountry, type PhoneCountryCode } from '@/services';

export type CountryPickerProps = {
  visible: boolean;
  onClose: () => void;
  value?: PhoneCountryCode;
  onSelect: (country: PhoneCountryCode) => void;
  title?: string;
};

export function CountryPicker({ visible, onClose, value, onSelect, title = 'Country code' }: CountryPickerProps) {
  const { spacing } = useTheme();
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const found = searchPhoneCountries(query);
    if (query.trim() || !value) return found;
    return [findPhoneCountry(value), ...phoneCountries().filter((c) => c.code !== value)];
  }, [query, value]);

  const close = () => {
    setQuery('');
    onClose();
  };
  const choose = (code: PhoneCountryCode) => {
    setQuery('');
    onSelect(code);
  };

  return (
    <BottomSheet visible={visible} onClose={close} title={title} snapPoints={['85%']}>
      <View style={{ paddingBottom: spacing.sm }}>
        <Input
          value={query}
          onChangeText={setQuery}
          leftIcon={Search}
          placeholder="Search country or code"
          accessibilityLabel="Search countries"
          autoCorrect={false}
          autoCapitalize="none"
          autoComplete="off"
          returnKeyType="search"
          onSubmitEditing={() => results[0] && choose(results[0].code)}
        />
      </View>
      <FlatList
        data={results}
        keyExtractor={(c) => c.code}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={16}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <CountryRow country={item} selected={item.code === value} onPress={() => choose(item.code)} />}
        ListEmptyComponent={
          <Text variant="body" color="textMuted" align="center" style={{ paddingVertical: spacing.xxl }}>
            {`No countries match “${query.trim()}”`}
          </Text>
        }
      />
    </BottomSheet>
  );
}

function CountryRow({ country, selected, onPress }: { country: PhoneCountry; selected: boolean; onPress: () => void }) {
  const { spacing, radius, layout, colors } = useTheme();
  const ltr = useLtrRun();
  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.99}
      haptic="selection"
      radius={radius.md}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${country.name} ${country.dialCode}`}
      contentStyle={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: layout.inputHeight,
        paddingHorizontal: spacing.sm,
        borderRadius: radius.md,
        backgroundColor: selected ? colors.primarySoft : undefined,
      }}
    >
      <Text variant="headline" accessible={false}>
        {country.flag}
      </Text>
      <Text variant="body" weight="medium" numberOfLines={1} style={{ flex: 1 }}>
        {country.name}
      </Text>
      <Text variant="callout" color="textMuted" tabular>
        {ltr(country.dialCode)}
      </Text>
      <View style={{ width: layout.iconSize.md, alignItems: 'center' }}>{selected ? <Icon icon={Check} size="md" color="primary" /> : null}</View>
    </PressableScale>
  );
}

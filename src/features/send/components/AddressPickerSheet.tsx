import { router } from 'expo-router';
import { Plus, Search } from 'lucide-react-native';
import { Fragment, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { AddressRow, AsyncView } from '@/components';
import { BottomSheet, Button, Divider, Input, ListRowSkeleton, useTheme } from '@/design-system';
import { getAddresses, useService, type Address } from '@/services';

export type AddressPickerSheetProps = {
  visible: boolean;
  title: string;
  selectedId?: string;
  excludeIds?: readonly string[];
  onClose: () => void;
  onSelect: (address: Address) => void;
};

export function AddressPickerSheet({ visible, title, selectedId, excludeIds = [], onClose, onSelect }: AddressPickerSheetProps) {
  const { spacing } = useTheme();
  const state = useService(getAddresses, []);
  const [query, setQuery] = useState('');
  const filter = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (list: Address[]) =>
      list.filter((a) => !excludeIds.includes(a.id) && (!q || [a.label, a.line1, a.area, a.city].some((f) => f.toLowerCase().includes(q))));
  }, [excludeIds, query]);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title} snapPoints={['72%', '92%']}>
      <Input leftIcon={Search} placeholder="Search saved places" value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" accessibilityLabel="Search saved places" />
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: spacing.md, gap: spacing.md }}>
        <AsyncView
          state={state}
          skeleton={
            <View accessibilityLabel="Loading saved places" accessibilityRole="progressbar">
              {[0, 1, 2, 3, 4].map((i) => (
                <Fragment key={i}>
                  {i > 0 ? <Divider inset={spacing.lg} /> : null}
                  <ListRowSkeleton />
                </Fragment>
              ))}
            </View>
          }
          isEmpty={(list) => filter(list).length === 0}
          empty={{ title: 'No matching places', message: 'Try a street, area or city name.' }}
        >
          {(list) => (
            <View>
              {filter(list).map((a, i) => (
              <Fragment key={a.id}>
                {i > 0 ? <Divider inset={spacing.lg} /> : null}
                <AddressRow
                  address={a}
                  selected={a.id === selectedId}
                  onPress={() => {
                    onSelect(a);
                    onClose();
                  }}
                />
              </Fragment>
              ))}
            </View>
          )}
        </AsyncView>
        <Button
          label="Add a new address"
          variant="secondary"
          leftIcon={Plus}
          onPress={() => {
            onClose();
            router.push('/addresses/edit');
          }}
        />
      </ScrollView>
    </BottomSheet>
  );
}

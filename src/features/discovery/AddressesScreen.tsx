import { router } from 'expo-router';
import { MapPinPlus, Warehouse } from 'lucide-react-native';
import { View } from 'react-native';

import { AddressRow, AsyncView } from '@/components';
import { Button, ListGroup, ListRow, ListRowSkeleton, Screen, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { getAddresses, useService, type Address } from '@/services';

import { useAddressBook } from './address-store';

const edit = (a: Address) => router.push({ pathname: '/addresses/edit', params: { id: a.id } });

// Mirrors the loaded groups: your places, then pickup points.
export function AddressesSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }} accessibilityLabel="Loading saved places" accessibilityRole="progressbar">
      <ListGroup title="Your places">
        {[0, 1, 2].map((i) => (
          <ListRowSkeleton key={i} />
        ))}
      </ListGroup>
      <ListGroup title="Pickup points">
        {[0, 1].map((i) => (
          <ListRowSkeleton key={i} />
        ))}
      </ListGroup>
    </View>
  );
}

export function AddressesScreen() {
  const { spacing } = useTheme();
  const revision = useAddressBook((s) => s.revision);
  const state = useService(getAddresses, [revision]);
  return (
    <Screen
      header={{ title: 'Saved places', variant: 'large', back: true }}
      refreshing={state.loading && state.data !== undefined}
      onRefresh={state.refetch}
      footer={<Button label="Add a place" leftIcon={MapPinPlus} onPress={() => router.push('/addresses/edit')} />}
    >
      <AsyncView state={state} skeleton={<AddressesSkeleton />} isEmpty={(l) => l.length === 0} empty={{ icon: MapPinPlus, title: 'No saved places', message: 'Save home, work and the people you send to most.', action: { label: 'Add a place', onPress: () => router.push('/addresses/edit') } }}>
        {(list) => {
          const lockers = list.filter((a) => a.contactName === 'Courio Lockers');
          const mine = list.filter((a) => !lockers.includes(a) && (a.kind !== 'other' || a.isDefault));
          const others = list.filter((a) => !mine.includes(a) && !lockers.includes(a));
          return (
            <View style={{ gap: spacing.xl }}>
              <StaggerItem index={0}>
                <ListGroup title="Your places">
                  {mine.map((a) => (
                    <AddressRow key={a.id} address={a} showDefault onPress={() => edit(a)} />
                  ))}
                </ListGroup>
              </StaggerItem>
              {others.length ? (
                <StaggerItem index={1}>
                  <ListGroup title="Friends and family" footer={`${others.length} places in ${new Set(others.map((a) => a.country)).size} countries`}>
                    {others.map((a) => (
                      <AddressRow key={a.id} address={a} onPress={() => edit(a)} />
                    ))}
                  </ListGroup>
                </StaggerItem>
              ) : null}
              <StaggerItem index={2}>
                <ListGroup title="Pickup points">
                  {lockers.map((a) => (
                    <ListRow key={a.id} icon={Warehouse} title={a.label} subtitle={`${a.line1} · ${a.city}`} onPress={() => edit(a)} />
                  ))}
                  <ListRow icon={Warehouse} title="Find lockers near you" subtitle="Collect parcels 24/7" onPress={() => router.push('/lockers')} />
                </ListGroup>
              </StaggerItem>
            </View>
          );
        }}
      </AsyncView>
    </Screen>
  );
}

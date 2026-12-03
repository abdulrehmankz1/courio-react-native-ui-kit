import { GripVertical, MapPinPlus, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { ReorderableList } from '@/components';
import { Button, Card, EmptyState, goBack, Icon, IconButton, Screen, SkeletonLine, Text, useTheme } from '@/design-system';
import { type Address, formatDistance, formatDuration, getAddresses, useService } from '@/services';
import { useSendDraftStore } from '@/store';

import { AddressPickerSheet } from './components/AddressPickerSheet';
import { routeDistance } from './send-logic';
import { useDraftQuote } from './use-draft-quote';

const ROW = 76;
const MAX_DROPS = 5;

function StopCard({ address, order, onRemove }: { address: Address; order: number; onRemove: () => void }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ height: ROW, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
      <Icon icon={GripVertical} size="md" color="textSubtle" />
      <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primaryFill, alignItems: 'center', justifyContent: 'center' }}>
        <Text variant="footnote" weight="bold" color="onPrimary" tabular>
          {order}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {address.label}
        </Text>
        <Text variant="footnote" color="textMuted" numberOfLines={1}>
          {address.line1}, {address.city}
        </Text>
      </View>
      <IconButton icon={X} label={`Remove ${address.label}`} size="sm" onPress={onRemove} />
    </View>
  );
}

export function MultiStopScreen() {
  const { spacing } = useTheme();
  const pickup = useSendDraftStore((s) => s.pickup);
  const drop = useSendDraftStore((s) => s.drop);
  const stops = useSendDraftStore((s) => s.stops);
  const quote = useDraftQuote();
  const [picking, setPicking] = useState<'pickup' | 'drop' | null>(null);
  const addresses = useService(getAddresses, []);
  const setPickup = useSendDraftStore((s) => s.setPickup);

  useEffect(() => {
    const home = addresses.data?.find((a) => a.isDefault);
    if (home && !useSendDraftStore.getState().pickup) setPickup(home);
  }, [addresses.data, setPickup]);
  const drops = drop ? [...stops, drop] : stops;

  const setStops = useSendDraftStore((s) => s.setStops);
  const commit = (next: Address[]) => setStops(next.slice(0, -1), next.at(-1) ?? null);
  const reorder = (from: number, to: number) => {
    const next = [...drops];
    const [moved] = next.splice(from, 1);
    if (moved) next.splice(to, 0, moved);
    commit(next);
  };

  return (
    <Screen
      header={{ title: 'Multi-stop route', back: true }}
      footer={<Button label={drops.length > 1 ? `Save ${drops.length} stops` : 'Save route'} onPress={goBack} disabled={!drops.length} />}
      overlay={
        <AddressPickerSheet
          visible={picking !== null}
          title={picking === 'pickup' ? 'Pickup from' : 'Add a drop-off'}
          selectedId={picking === 'pickup' ? pickup?.id : undefined}
          excludeIds={picking === 'pickup' ? drops.map((d) => d.id) : [pickup?.id ?? '', ...drops.map((d) => d.id)]}
          onClose={() => setPicking(null)}
          onSelect={(a) => (picking === 'pickup' ? setPickup(a) : commit([...drops, a]))}
        />
      }
    >
      <Card variant="peach" padding="lg">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Text variant="overline" color="textSubtle" uppercase>
              Pickup
            </Text>
            {pickup ? (
              <>
                <Text variant="bodyStrong">{pickup.label}</Text>
                <Text variant="footnote" color="textMuted">
                  {pickup.line1}, {pickup.city}
                </Text>
              </>
            ) : (
              <>
                <SkeletonLine variant="bodyStrong" width="50%" />
                <SkeletonLine variant="footnote" width="70%" />
              </>
            )}
          </View>
          <Button label="Change" variant="ghost" size="sm" fullWidth={false} onPress={() => setPicking('pickup')} />
        </View>
      </Card>

      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <Text variant="title3">Drop-offs</Text>
          {drops.length > 1 ? (
            <Text variant="footnote" color="textMuted">
              Long press to reorder
            </Text>
          ) : null}
        </View>
        {drops.length ? (
          <ReorderableList
            items={drops}
            keyExtractor={(a) => a.id}
            rowHeight={ROW}
            itemLabel={(a) => a.label}
            onReorder={reorder}
            renderItem={(a, i) => <StopCard address={a} order={i + 1} onRemove={() => commit(drops.filter((d) => d.id !== a.id))} />}
          />
        ) : (
          <EmptyState compact icon={MapPinPlus} title="No drop-offs yet" message="Add up to five places. We plan the fastest order, and you can drag to change it." />
        )}
      </View>

      <Button label="Add a drop-off" variant="secondary" leftIcon={MapPinPlus} onPress={() => setPicking('drop')} disabled={drops.length >= MAX_DROPS} />
      <Text variant="footnote" color="textMuted" align="center">
        {drops.length >= MAX_DROPS ? `Up to ${MAX_DROPS} stops. Remove one to add another.` : `Up to ${MAX_DROPS} stops`}
      </Text>

      {pickup && drops.length ? (
        <Text variant="subhead" color="textMuted" align="center">
          {formatDistance(routeDistance({ pickup, drop: drops.at(-1) ?? null, stops: drops.slice(0, -1) }))} in total · about {formatDuration(quote.etaMin)}
        </Text>
      ) : null}
    </Screen>
  );
}

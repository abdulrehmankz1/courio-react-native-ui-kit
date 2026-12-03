import { router } from 'expo-router';
import { Info } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';

import { AsyncView, RouteStops } from '@/components';
import { Card, IconLabel, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatDistance, getVehicles, useService } from '@/services';
import { useCurrency, useSendDraftStore } from '@/store';

import { SendStepScreen } from './components/SendStepScreen';
import { VehicleCard, VehicleCardSkeleton } from './components/VehicleCard';
import { draftQuote, routeDistance } from './send-logic';
import { useDraft } from './use-draft-quote';

export function SendVehicleScreen() {
  const { spacing } = useTheme();
  const draft = useDraft();
  const setVehicle = useSendDraftStore((s) => s.setVehicle);
  const weightKg = draft.package.weightKg;
  const currency = useCurrency();
  const distance = routeDistance(draft);
  const state = useService(() => getVehicles({ weightKg, distanceKm: distance }), [weightKg, distance]);

  useEffect(() => {
    const list = state.data;
    if (list?.length && !list.some((v) => v.id === draft.vehicleId)) setVehicle(list[0].id);
  }, [draft.vehicleId, setVehicle, state.data]);

  return (
    <SendStepScreen step={2} title="Pick a vehicle" cta="Set pickup time" onNext={() => router.push('/send/schedule')} disabled={!draft.vehicleId}>
      <AsyncView
        state={state}
        skeleton={
          <View style={{ gap: spacing.md }} accessibilityLabel="Loading vehicles" accessibilityRole="progressbar">
            {[0, 1, 2, 3].map((i) => (
              <VehicleCardSkeleton key={i} />
            ))}
          </View>
        }
        isEmpty={(l) => l.length === 0}
        empty={{ title: 'Too heavy for one trip', message: 'Split the parcel or book a moving truck for loads over 3.5 t.', action: { label: 'See moving options', onPress: () => router.push('/services/moving') } }}
      >
        {(vehicles) => (
          <View accessibilityRole="radiogroup" accessibilityLabel="Vehicle" style={{ gap: spacing.md }}>
            {vehicles.map((v, i) => {
              const q = draftQuote({ ...draft, vehicleId: v.id }, currency);
              return (
                <StaggerItem key={v.id} index={i}>
                  <VehicleCard vehicle={v} price={q.total} etaMin={q.etaMin} selected={draft.vehicleId === v.id} onPress={() => setVehicle(v.id)} />
                </StaggerItem>
              );
            })}
          </View>
        )}
      </AsyncView>
      <IconLabel icon={Info} iconColor="textSubtle" variant="footnote" color="textMuted" align="start" label={`Every vehicle here fits your ${weightKg} kg parcel. Prices include the base fare, distance and service fee.`} />
      {draft.pickup && draft.drop ? (
        <Card variant="filled" padding="lg">
          <View style={{ gap: spacing.md }}>
            <Text variant="overline" color="textSubtle" uppercase>
              Your route · {formatDistance(distance)}
            </Text>
            <RouteStops from={draft.pickup.label} fromCaption={`${draft.pickup.line1}, ${draft.pickup.city}`} to={draft.drop.label} toCaption={`${draft.drop.line1}, ${draft.drop.city}`} />
          </View>
        </Card>
      ) : null}
    </SendStepScreen>
  );
}

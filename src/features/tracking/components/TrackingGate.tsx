import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Screen, Skeleton } from '@/design-system';
import type { Tracking } from '@/services';

import { OrderAsync } from '../../orders/components/OrderAsync';
import { useRouteId, useTrackingData } from '../../orders/hooks';

export function TrackingGate({ title, children }: { title: string; children: (data: Tracking) => ReactNode }) {
  const state = useTrackingData(useRouteId());
  if (state.data) return <>{children(state.data)}</>;
  // While loading, the map area stays full-bleed like the live screen; errors get the padded layout.
  const loading = state.loading && !state.error;
  return (
    <Screen header={{ title, back: true }} scroll={!loading} padded={!loading} gap={loading ? 'none' : 'lg'}>
      <OrderAsync
        state={state}
        skeleton={
          <View style={{ flex: 1 }} accessibilityLabel="Loading map" accessibilityRole="progressbar">
            <Skeleton radius="none" style={{ flex: 1 }} />
          </View>
        }
      >
        {() => null}
      </OrderAsync>
    </Screen>
  );
}

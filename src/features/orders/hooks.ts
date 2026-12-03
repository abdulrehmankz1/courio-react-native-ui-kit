import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

import { getTracking, useService, type ServiceState, type Tracking } from '@/services';

import { applyPatch, useOrderActivityStore } from './store';

export function useRouteId() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return Array.isArray(id) ? id[0] : (id ?? '');
}

export function useTrackingData(id: string): ServiceState<Tracking> {
  const state = useService(() => getTracking(id), [id]);
  const patches = useOrderActivityStore((s) => s.patches);
  const data = useMemo(() => (state.data ? { ...state.data, order: applyPatch(state.data.order, patches) } : undefined), [patches, state.data]);
  return { ...state, data };
}

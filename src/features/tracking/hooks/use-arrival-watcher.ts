import { router, usePathname } from 'expo-router';
import { MapPin } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { feedback } from '@/audio';
import { toast } from '@/design-system';
import { useNow } from '@/motion';
import { isLiveHandoff, isSameHandoff, useAuthStore, useHandoffStore, useRoleStore } from '@/store';

import { handoffCopy } from '../../rider/logic';
import { dueArrivals, useArrivalClock } from '../arrival-clock';

export const ARRIVAL_TOAST_MS = 8000;

export const isTrackingPath = (pathname: string, orderId: string) => pathname === `/track/${orderId}` || pathname === `/track/map/${orderId}`;

const RIDER_JOB_PATHS = ['/rider/navigate', '/rider/pickup'];

// App-wide: finishes live trips off-screen and surfaces handoff events wherever the user is.
export function useArrivalWatcher() {
  const pathname = usePathname();
  // Signed out or locked, nothing is timed or announced, so no order details reach the next person.
  const signedIn = useAuthStore((s) => s.status === 'signedIn');
  const role = useRoleStore((s) => (signedIn ? s.role : null));
  const pending = useArrivalClock((s) => s.pending);
  const { orderId, phase, arrivedAt, extraMinutes } = useHandoffStore(useShallow((s) => ({ orderId: s.orderId, phase: s.phase, arrivedAt: s.arrivedAt, extraMinutes: s.extraMinutes })));
  const timing = role === 'customer' && Object.keys(pending).length > 0;
  const now = useNow(1000, timing);

  useEffect(() => {
    if (!timing) return;
    for (const [id, stage] of dueArrivals(pending, now)) {
      useArrivalClock.getState().clear(id);
      const s = useHandoffStore.getState();
      if ((isSameHandoff(s, id, stage) && s.phase !== 'idle') || isLiveHandoff(s.phase)) continue;
      if (s.phase === 'completed') s.reset();
      useHandoffStore.getState().courierArrived(id, stage);
    }
  }, [now, pending, timing]);

  useEffect(() => {
    if (role !== 'customer' || phase !== 'arrived' || !orderId || isTrackingPath(pathname, orderId)) return;
    if (!useHandoffStore.getState().announce()) return;
    feedback.courierArrived({ visual: 'flash' });
    toast.show({
      title: 'Your courier is here',
      message: 'Come and collect your parcel.',
      tone: 'info',
      icon: MapPin,
      duration: ARRIVAL_TOAST_MS,
      action: { label: 'Track', onPress: () => router.push({ pathname: '/track/[id]', params: { id: orderId } }) },
    });
  }, [arrivedAt, orderId, pathname, phase, role]);

  const previous = useRef(phase);
  useEffect(() => {
    const was = previous.current;
    previous.current = phase;
    if (role !== 'rider' || was === phase || RIDER_JOB_PATHS.some((p) => pathname.startsWith(p))) return;
    if (phase !== 'coming' && phase !== 'needsTime') return;
    toast.notify(handoffCopy(phase, extraMinutes).title, 'Open navigation to hand over the parcel.');
  }, [extraMinutes, pathname, phase, role]);
}

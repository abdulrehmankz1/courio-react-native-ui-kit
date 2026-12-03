import { router } from 'expo-router';

import { ArrivalCard } from '@/components';
import type { Tracking } from '@/services';

import type { ArrivalHandoff } from '../hooks/use-arrival-handoff';

export function ArrivalLayer({ data, handoff, guest = false }: { data: Tracking; handoff: ArrivalHandoff; guest?: boolean }) {
  const { order, courier } = data;
  if (!handoff.active || !courier) return null;
  const params = { id: order.id };
  return (
    <ArrivalCard
      stage={handoff.stage}
      phase={handoff.phase}
      courier={courier}
      orderCode={order.code}
      arrivedAt={handoff.arrivedAt}
      extraMinutes={handoff.extraMinutes}
      onComing={handoff.coming}
      onNeedTime={handoff.needTime}
      onHandedOver={handoff.handedOver}
      onCall={guest ? undefined : () => router.push({ pathname: '/call/[id]', params })}
      onChat={guest ? undefined : () => router.push({ pathname: '/chat/[id]', params })}
    />
  );
}

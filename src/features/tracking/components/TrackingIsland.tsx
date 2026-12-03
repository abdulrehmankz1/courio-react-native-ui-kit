import { Bike, PackageCheck } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Island, IslandIcon, IslandLabel, IslandProgress, IslandText } from '@/components';
import { Avatar, useTheme } from '@/design-system';
import { formatDistance, formatTime, minutesAfter, type Tracking } from '@/services';
import type { HandoffStage } from '@/store';

import { isLive } from '../../orders/order-rules';

export type TrackingIslandProps = { data: Tracking; progress: number; etaMinutes: number; arrived: boolean; handoff?: { active: boolean; stage: HandoffStage } };

export function TrackingIsland({ data, progress, etaMinutes, arrived, handoff }: TrackingIslandProps) {
  const { spacing } = useTheme();
  const here = !!handoff?.active;
  // A manual toggle only applies to the phase it was made in, so arrival re-expands the island.
  const [toggle, setToggle] = useState<{ here: boolean; open: boolean } | null>(null);
  const open = toggle && toggle.here === here ? toggle.open : here;
  const { order, courier } = data;
  const first = courier?.name.split(' ')[0] ?? 'Courier';
  const left = formatDistance(order.distanceKm * (1 - progress));
  const eta = arrived ? 'Here' : `${etaMinutes} min`;
  const at = formatTime(minutesAfter(etaMinutes));
  const headline = here ? 'Your courier is here' : arrived ? `${first} is at your door` : `${first} is ${left} away`;
  const detail = here ? (handoff?.stage === 'pickup' ? `${order.code} · Hand over your parcel` : `${order.code} · Collect your parcel`) : `${order.code} · Arriving ${at}`;
  return (
    <Island
      visible={!!courier && (isLive(order.status) || here)}
      accessibilityLabel={here ? `Your courier ${first} is here with ${order.code}` : `${first} arriving in ${etaMinutes} minutes, ${left} away`}
      leading={<IslandIcon icon={arrived ? PackageCheck : Bike} tone={arrived ? 'success' : 'primary'} />}
      trailing={<IslandLabel>{eta}</IslandLabel>}
      title={here ? 'Your courier is here' : arrived ? `${first} is at your door` : `Arriving ${at}`}
      isExpanded={open}
      onExpandedChange={(next) => setToggle({ here, open: next })}
      expanded={
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            {courier ? <Avatar name={courier.name} uri={courier.avatarUrl} size="md" /> : null}
            <View style={{ flex: 1 }}>
              <IslandText>{headline}</IslandText>
              <IslandText variant="subhead" muted>
                {detail}
              </IslandText>
            </View>
            <IslandText variant="title3">{eta}</IslandText>
          </View>
          <IslandProgress value={progress} />
        </View>
      }
    />
  );
}

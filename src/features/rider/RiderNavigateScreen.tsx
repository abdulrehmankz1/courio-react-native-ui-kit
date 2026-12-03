import { router } from 'expo-router';
import { CircleCheck, Navigation, Route } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { announce, useA11y, useOrderAnnouncements } from '@/accessibility';
import { Island, IslandIcon, IslandLabel, IslandProgress, IslandText, LiveRouteMap } from '@/components';
import { Dialog, EmptyState, Screen, Skeleton } from '@/design-system';
import { formatDistance, formatDuration, formatMoney, formatTime, nowIso } from '@/services';

import { ArrivalPanel } from './components/ArrivalPanel';
import { handoffKeyOf } from './handoff-events';
import { jobContact } from './job-contact';
import { NavigationPanel } from './components/NavigationPanel';
import { NavTopBar } from './components/NavTopBar';
import { TurnBanner } from './components/TurnBanner';
import { useActiveJob } from './hooks/use-active-job';
import { useHandoff } from './hooks/use-handoff';
import { useLegProgress } from './hooks/use-leg-progress';
import { etaMinutes, handoffCopy, LEGS, nextTurn, type JobStage } from './logic';
import { DELIVERY_TIP, useRiderJobStore } from './store';

const MAP_TOP = 190;
// Bike sits two thirds down the strip of map left between the banner and the bottom panel.
const FOLLOW_AT = 0.7;

type LegMapProps = { stage: JobStage; progress: SharedValue<number>; pickupLabel: string; dropLabel: string; bottom: number; summary?: string };

// Keyed by stage so each leg records its own departure time.
function LegMap({ stage, progress, pickupLabel, dropLabel, bottom, summary }: LegMapProps) {
  const { height } = useWindowDimensions();
  const [departed] = useState(() => formatTime(nowIso()));
  const toPickup = stage === 'toPickup';
  const y = height > 0 ? (MAP_TOP + (height - MAP_TOP - bottom) * FOLLOW_AT) / height : 0.66;
  return (
    <LiveRouteMap
      progress={progress}
      leg={LEGS[stage]}
      origin={toPickup ? { kind: 'start', caption: departed } : { kind: 'pickup', label: pickupLabel, title: 'Picked up', caption: departed }}
      destination={toPickup ? { kind: 'pickup', label: pickupLabel } : { kind: 'drop', label: dropLabel }}
      anchor={{ x: 0.5, y }}
      insets={{ top: MAP_TOP, bottom }}
      summary={summary}
      style={StyleSheet.absoluteFill}
    />
  );
}

// Spoken leg status, approach milestones, turn changes and arrival for screen-reader riders.
function useNavAnnouncements({ stage, fraction, arrived, legKm, place }: { stage: JobStage; fraction: number; arrived: boolean; legKm?: number; place?: string }) {
  const { screenReader } = useA11y();
  const pickup = stage === 'toPickup';
  const active = legKm !== undefined;
  const km = legKm === undefined ? undefined : legKm * (1 - fraction);
  useOrderAnnouncements({ status: active ? (pickup ? 'assigned' : 'picked_up') : undefined, distanceMeters: km === undefined || arrived ? undefined : km * 1000, subject: pickup ? 'Pickup' : 'Drop-off' });
  const instruction = legKm === undefined ? undefined : nextTurn(stage, fraction, legKm).step.instruction;
  const lastTurn = useRef(instruction);
  useEffect(() => {
    const was = lastTurn.current;
    lastTurn.current = instruction;
    if (screenReader && !arrived && instruction && was && was !== instruction) announce(instruction);
  }, [arrived, instruction, screenReader]);
  const wasArrived = useRef(arrived);
  useEffect(() => {
    const was = wasArrived.current;
    wasArrived.current = arrived;
    if (screenReader && arrived && !was) announce(`Arrived at ${pickup ? 'pickup' : 'drop-off'}${place ? `, ${place}` : ''}`, { priority: 'high' });
  }, [arrived, pickup, place, screenReader]);
}

function Navigate() {
  const { request, failed } = useActiveJob();
  const stage = useRiderJobStore((s) => s.stage);
  const complete = useRiderJobStore((s) => s.complete);
  const summary = useRiderJobStore((s) => !!s.proof);
  const { progress, fraction, arrived, arriveNow } = useLegProgress(stage);
  const [expandedIsland, setExpandedIsland] = useState(false);
  const handoff = useHandoff(handoffKeyOf(request), stage === 'toPickup' ? 'pickup' : 'dropoff');
  useNavAnnouncements({ stage, fraction, arrived, legKm: request ? (stage === 'toPickup' ? request.pickupDistanceKm : request.distanceKm) : undefined, place: request ? (stage === 'toPickup' ? request.pickup.line1 : request.drop.line1) : undefined });

  if (!request) {
    return (
      failed ? (
        <Screen header={{ title: 'Navigation', back: true }}>
          <EmptyState icon={Route} title="No active delivery" message="Accept a request from your home screen to start navigating." action={{ label: 'Back to home', onPress: () => router.replace('/rider') }} />
        </Screen>
      ) : (
        // Full-bleed like the live map, so the map replaces it without a jump.
        <Screen scroll={false} header={false} padded={false} safeTop={false} safeBottom={false} keyboard={false} gap="none">
          <Skeleton radius="none" style={{ flex: 1 }} />
        </Screen>
      )
    );
  }

  const pickup = stage === 'toPickup';
  const contact = jobContact(request.orderId);
  const legKm = pickup ? request.pickupDistanceKm : request.distanceKm;
  const km = legKm * (1 - fraction);
  const minutes = etaMinutes(km);
  const turn = nextTurn(stage, fraction, legKm);
  const place = pickup ? request.pickup : request.drop;
  const earned = request.fare.amount + DELIVERY_TIP;
  const talking = arrived && handoff.phase !== 'idle';
  const copy = handoffCopy(handoff.phase, handoff.extraMinutes);
  const islandTitle = talking ? copy.title : turn.step.instruction;

  const act = () => {
    if (pickup) router.push('/rider/pickup');
    else router.push('/rider/dropoff');
  };

  const finish = (href: '/rider' | '/rider/earnings') => {
    complete();
    router.replace(href);
  };

  return (
    <Screen
      scroll={false}
      header={false}
      padded={false}
      safeTop={false}
      safeBottom={false}
      keyboard={false}
      gap="none"
      overlay={
        <Island
          accessibilityLabel={arrived ? islandTitle : `${turn.step.instruction}, ${formatDuration(minutes)} to ${pickup ? 'pickup' : 'drop-off'}`}
          leading={<IslandIcon icon={Navigation} />}
          trailing={<IslandLabel>{arrived ? copy.short : formatDuration(minutes)}</IslandLabel>}
          title={islandTitle}
          isExpanded={expandedIsland}
          onExpandedChange={setExpandedIsland}
          expanded={
            <>
              <IslandText>{arrived ? islandTitle : turn.step.instruction}</IslandText>
              <IslandText variant="subhead" muted>{`${pickup ? 'Pickup' : 'Drop-off'} · ${place.line1}`}</IslandText>
              <IslandProgress value={fraction} />
            </>
          }
        />
      }
    >
      <LegMap
        key={stage}
        stage={stage}
        progress={progress}
        pickupLabel={request.pickup.line1}
        dropLabel={request.drop.line1}
        bottom={arrived ? 340 : 280}
        summary={arrived ? `You have arrived at ${place.line1}.` : `${turn.step.instruction} in ${formatDistance(turn.km)}. ${formatDistance(km)} to ${pickup ? 'pickup' : 'drop-off'} at ${place.line1}, ${formatDuration(minutes)}.`}
      />
      <NavTopBar>{arrived ? null : <TurnBanner icon={turn.step.icon} instruction={turn.step.instruction} km={turn.km} />}</NavTopBar>
      {arrived ? (
        <ArrivalPanel
          handoff={handoff}
          stage={pickup ? 'pickup' : 'dropoff'}
          place={place.contactName}
          address={`${place.line1}, ${place.area}`}
          actionLabel={pickup ? 'Confirm pickup' : 'Complete delivery'}
          onAction={act}
          onCall={contact.call}
        />
      ) : (
        <NavigationPanel
          stageLabel={pickup ? 'Heading to pickup' : 'Delivering'}
          tone={pickup ? 'primary' : 'success'}
          place={place.contactName}
          address={`${place.line1}, ${place.area}`}
          minutes={minutes}
          km={km}
          fraction={fraction}
          onSkip={arriveNow}
          contact={contact}
        />
      )}
      <Dialog
        visible={summary}
        onClose={() => undefined}
        dismissible={false}
        tone="success"
        icon={CircleCheck}
        title="Delivery complete"
        message={`You earned ${formatMoney({ amount: earned, currency: request.fare.currency })}, including a ${formatMoney({ amount: DELIVERY_TIP, currency: request.fare.currency })} tip from ${request.customerName}.`}
        actions={[
          { label: 'View earnings', onPress: () => finish('/rider/earnings') },
          { label: 'Back to home', tone: 'primary', onPress: () => finish('/rider') },
        ]}
      />
    </Screen>
  );
}

export function RiderNavigateScreen() {
  return <Navigate />;
}

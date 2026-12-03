import { Clock, PackageCheck, Timer } from 'lucide-react-native';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, IconLabel, Tag, Text, useTheme } from '@/design-system';
import { useEntering, useExiting, useLayoutTransition } from '@/motion';
import { formatTimer, type Courier } from '@/services';
import type { HandoffPhase, HandoffStage } from '@/store';

import { CourierCard } from './CourierCard';
import { DrawnCheck } from './DrawnCheck';
import { useElapsedSeconds } from './time';

export const FREE_WAIT_MIN = 5;

export const arrivalMessage = (stage: HandoffStage) => (stage === 'pickup' ? 'Your courier has arrived — please hand over your parcel.' : 'Your courier has arrived — please collect your parcel.');

export const COMING_MESSAGE = 'Courier notified, they’re waiting for you.';

export function WaitingTimer({ since, extraMinutes = 0 }: { since: number | null; extraMinutes?: number }) {
  const { spacing } = useTheme();
  const elapsed = useElapsedSeconds(since);
  const free = (FREE_WAIT_MIN + extraMinutes) * 60 - elapsed;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }} accessible accessibilityLabel={`Waiting ${formatTimer(elapsed)}`}>
      <IconLabel icon={Timer} label={`Waiting ${formatTimer(elapsed)}`} variant="subhead" color="textMuted" tabular />
      <Tag label={free > 0 ? `Free wait ${formatTimer(free)}` : 'Waiting fee applies'} tone={free > 60 ? 'success' : 'warning'} />
    </View>
  );
}

export type ArrivalCardProps = {
  stage: HandoffStage;
  phase: HandoffPhase;
  courier: Courier;
  orderCode: string;
  arrivedAt: number | null;
  extraMinutes: number;
  onComing: () => void;
  onNeedTime: () => void;
  onHandedOver: () => void;
  onCall?: () => void;
  onChat?: () => void;
};

export function ArrivalCard({ stage, phase, courier, orderCode, arrivedAt, extraMinutes, onComing, onNeedTime, onHandedOver, onCall, onChat }: ArrivalCardProps) {
  const { colors, spacing, radius, shadow, layout } = useTheme();
  const insets = useSafeAreaInsets();
  const entering = useEntering();
  const exiting = useExiting();
  const transition = useLayoutTransition();
  const coming = phase === 'coming';
  const first = courier.name.split(' ')[0];

  return (
    <Animated.View
      entering={entering(0, 'fadeUp')}
      exiting={exiting}
      layout={transition}
      accessibilityLiveRegion="assertive"
      style={{
        position: 'absolute',
        left: spacing.sm,
        right: spacing.sm,
        bottom: insets.bottom + spacing.sm,
        zIndex: 60,
        backgroundColor: colors.elevated,
        borderRadius: radius.xl,
        borderWidth: layout.borderWidth,
        borderColor: colors.line,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.xl,
        gap: spacing.lg,
        ...shadow('xl'),
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Tag label={stage === 'pickup' ? 'At pickup' : 'At your door'} tone="success" icon={PackageCheck} />
        <Text variant="footnote" color="textSubtle" tabular>
          {orderCode}
        </Text>
      </View>
      <View style={{ gap: spacing.xs }}>
        <Text variant="title2">{coming ? `${first} is waiting` : `${first} is here`}</Text>
        <Text variant="body" color="textMuted">
          {coming ? COMING_MESSAGE : arrivalMessage(stage)}
        </Text>
      </View>
      <CourierCard courier={courier} onCall={onCall} onChat={onChat} />
      <WaitingTimer since={arrivedAt} extraMinutes={extraMinutes} />
      {coming ? (
        <Animated.View key="coming" entering={entering(0, 'fade')} style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.successSoft }}>
            <DrawnCheck size={32} duration={700} />
            <Text variant="bodyStrong" style={{ flex: 1 }}>
              On your way · {first} knows
            </Text>
          </View>
          <Button label="Parcel handed over" leftIcon={PackageCheck} onPress={onHandedOver} />
        </Animated.View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          <Button label="I’m coming" onPress={onComing} />
          <Button
            label={phase === 'needsTime' ? `${first} will wait ${extraMinutes} more min` : 'Need 2 more minutes'}
            variant="outline"
            leftIcon={Clock}
            disabled={phase === 'needsTime'}
            onPress={onNeedTime}
          />
        </View>
      )}
    </Animated.View>
  );
}

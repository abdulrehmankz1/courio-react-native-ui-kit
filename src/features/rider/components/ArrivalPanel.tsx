import { Phone } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, Tag, Text, useScreenInsets, useTheme } from '@/design-system';

import type { HandoffState } from '../hooks/use-handoff';
import { HandoffStatus } from './HandoffStatus';

export type ArrivalPanelProps = {
  handoff: HandoffState;
  stage: 'pickup' | 'dropoff';
  place: string;
  address: string;
  actionLabel: string;
  onAction: () => void;
  onCall: () => void;
};

export function ArrivalPanel({ handoff, stage, place, address, actionLabel, onAction, onCall }: ArrivalPanelProps) {
  const { colors, spacing, radius, layout, shadow } = useTheme();
  const insets = useScreenInsets();
  const notified = handoff.phase !== 'idle';
  return (
    <View
      style={[
        { position: 'absolute', left: 0, right: 0, bottom: 0, gap: spacing.lg, padding: layout.screenGutter, paddingBottom: Math.max(insets.bottom, layout.screenGutter) + spacing.sm, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.line },
        shadow('xl'),
      ]}
    >
      <View style={{ gap: spacing.xs }}>
        <Tag label={stage === 'pickup' ? 'At pickup' : 'At drop-off'} tone="success" />
        <Text variant="title2">You&apos;ve arrived</Text>
        <Text variant="subhead" color="textMuted" numberOfLines={2}>
          {`${place} · ${address}`}
        </Text>
      </View>
      {notified ? <HandoffStatus handoff={handoff} /> : null}
      {handoff.suggestCall ? (
        <Button label="No reply yet? Call customer" variant="outline" size="md" leftIcon={Phone} onPress={onCall} />
      ) : null}
      {notified ? null : <Button label="Notify customer" onPress={handoff.notify} />}
      <Button label={actionLabel} variant={notified ? 'primary' : 'ghost'} size={notified ? 'lg' : 'md'} onPress={onAction} />
      {notified && handoff.phase !== 'coming' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Text variant="caption" color="textSubtle" uppercase>
            Demo
          </Text>
          <Button label="Customer is coming" variant="ghost" size="sm" fullWidth={false} onPress={handoff.simulateComing} />
          <Button label="Needs 3 min" variant="ghost" size="sm" fullWidth={false} onPress={() => handoff.simulateNeedsTime(3)} />
        </View>
      ) : null}
    </View>
  );
}

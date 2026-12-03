import { router } from 'expo-router';
import { KeyRound, PackageSearch } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, ButtonSkeleton, Card, Checkbox, Divider, EmptyState, goBack, Input, Screen, Skeleton, SkeletonLine, Stepper, toast, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { useHandoffStore } from '@/store';
import { formatNumber, type RideRequest } from '@/services';

import { HandoffStatus } from './components/HandoffStatus';
import { handoffKeyOf } from './handoff-events';
import { ScanFrame, ScanFrameSkeleton } from './components/ScanFrame';
import { useActiveJob } from './hooks/use-active-job';
import { useHandoff } from './hooks/use-handoff';
import { usePickupForm } from './hooks/use-pickup-form';
import { useRiderJobStore } from './store';

const STEPS = ['Scan', 'Check', 'PIN'] as const;

const checklist = (r: RideRequest) => [
  'Parcel is sealed and undamaged',
  `Contents match: ${r.package.description}`,
  `Size ${r.package.size}, about ${formatNumber(r.package.weightKg, 1)} kg`,
  ...(r.package.fragile ? ['Fragile label is on the box'] : []),
];

// Mirrors PickupBody: stepper, scan frame and the parcel checklist.
function PickupSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      <View style={{ gap: spacing.sm }}>
        <Skeleton height={4} radius="pill" />
        <SkeletonLine variant="footnote" width="30%" />
      </View>
      <ScanFrameSkeleton />
      <Card variant="outlined" padding="md" style={{ gap: spacing.xs }}>
        {[0, 1, 2].map((i) => (
          <View key={i}>
            {i > 0 ? <Divider /> : null}
            <View style={{ minHeight: 48, justifyContent: 'center' }}>
              <SkeletonLine variant="body" width="75%" />
            </View>
          </View>
        ))}
      </Card>
    </View>
  );
}

function PickupBody({ request }: { request: RideRequest }) {
  const { spacing } = useTheme();
  const pickedUp = useRiderJobStore((s) => s.pickedUp);
  const items = checklist(request);
  const form = usePickupForm(items.length);
  const code = `CO-${request.id.slice(-4)}`;
  const handoff = useHandoff(handoffKeyOf(request), 'pickup');

  const confirm = () => {
    if (!form.submit()) return;
    useHandoffStore.getState().complete();
    pickedUp();
    toast.success('Parcel picked up', `Head to ${request.drop.area} to deliver`);
    goBack();
  };

  return (
    <Screen
      header={{ title: 'Confirm pickup', back: true, subtitle: `${request.pickup.contactName} · ${request.pickup.line1}` }}
      gap="xl"
      footer={<Button label="Confirm pickup" disabled={!form.ready} onPress={confirm} />}
    >
      <HandoffStatus handoff={handoff} />
      <Stepper steps={STEPS} current={form.step} showLabels />
      <StaggerItem index={0}>
        <ScanFrame scanned={form.scanned} code={code} onScan={form.scan} />
      </StaggerItem>
      <StaggerItem index={1}>
        <Card variant="outlined" padding="md" style={{ gap: spacing.xs }}>
          {items.map((label, i) => (
            <View key={label}>
              {i > 0 ? <Divider /> : null}
              <View style={{ minHeight: 48, justifyContent: 'center' }}>
                <Checkbox checked={form.checked[i]} onChange={(v) => form.toggle(i, v)} label={label} />
              </View>
            </View>
          ))}
        </Card>
      </StaggerItem>
      <StaggerItem index={2}>
        <Input
          label="Sender's 4-digit PIN"
          leftIcon={KeyRound}
          value={form.pin}
          onChangeText={form.setPin}
          keyboardType="number-pad"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          accessibilityHint="4 digits, ask the sender to read it out"
          error={form.error}
          helper="Demo PIN is 4821"
          returnKeyType="done"
          onSubmitEditing={form.ready ? confirm : undefined}
        />
      </StaggerItem>
    </Screen>
  );
}

function Pickup() {
  const { request, failed } = useActiveJob();
  if (!request) {
    return (
      <Screen header={{ title: 'Confirm pickup', back: true }} gap="xl" footer={failed ? undefined : <ButtonSkeleton />}>
        {failed ? (
          <EmptyState icon={PackageSearch} title="Nothing to pick up" message="Accept a request first, then confirm the parcel here." action={{ label: 'Back to home', onPress: () => router.replace('/rider') }} />
        ) : (
          <PickupSkeleton />
        )}
      </Screen>
    );
  }
  return <PickupBody request={request} />;
}

export function RiderPickupScreen() {
  return <Pickup />;
}

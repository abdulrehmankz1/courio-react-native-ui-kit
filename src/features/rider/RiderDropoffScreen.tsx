import { router } from 'expo-router';
import { Camera, PackageSearch } from 'lucide-react-native';
import { View } from 'react-native';

import { OTPInput, SignaturePad } from '@/components';
import { Button, ButtonSkeleton, EmptyState, goBack, Screen, SegmentedControl, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { useHandoffStore } from '@/store';
import type { RideRequest } from '@/services';

import { HandoffStatus } from './components/HandoffStatus';
import { ScanFrame, ScanFrameSkeleton } from './components/ScanFrame';
import { handoffKeyOf } from './handoff-events';
import { useActiveJob } from './hooks/use-active-job';
import { useDropoffProof } from './hooks/use-dropoff-proof';
import { useHandoff } from './hooks/use-handoff';
import { RECIPIENT_PIN, type ProofMethod } from './logic';
import { useRiderJobStore } from './store';

const METHODS: readonly { value: ProofMethod; label: string }[] = [
  { value: 'photo', label: 'Photo' },
  { value: 'pin', label: 'Recipient PIN' },
  { value: 'signature', label: 'Signature' },
];

// Mirrors DropoffBody with the default photo method.
function DropoffSkeleton() {
  const { spacing, layout } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      <View style={{ gap: spacing.sm }}>
        <SkeletonLine variant="headline" width="65%" />
        <Skeleton height={layout.minTouch + 4} radius="pill" />
      </View>
      <ScanFrameSkeleton />
    </View>
  );
}

function DropoffBody({ request }: { request: RideRequest }) {
  const { spacing } = useTheme();
  const form = useDropoffProof();
  const handoff = useHandoff(handoffKeyOf(request), 'dropoff');
  const recipient = request.drop.contactName;
  const first = recipient.split(' ')[0];

  const confirm = () => {
    if (!form.ready || !form.submit()) return;
    useHandoffStore.getState().complete();
    useRiderJobStore.getState().handOver(form.method);
    goBack();
  };

  return (
    <Screen
      header={{ title: 'Proof of delivery', back: true, subtitle: `${recipient} · ${request.drop.line1}` }}
      gap="xl"
      scroll={form.method !== 'signature'}
      footer={<Button label="Complete delivery" disabled={!form.ready} onPress={confirm} />}
    >
      <HandoffStatus handoff={handoff} />
      <StaggerItem index={0} style={{ gap: spacing.sm }}>
        <Text variant="headline">How are you handing it over?</Text>
        <SegmentedControl options={METHODS} value={form.method} onChange={form.setMethod} accessibilityLabel="Proof of delivery method" />
      </StaggerItem>
      <StaggerItem index={1}>
        {form.method === 'photo' ? (
          <ScanFrame
            scanned={form.photo}
            code={request.id}
            onScan={form.takePhoto}
            copy={{ icon: Camera, action: 'Take hand-over photo', done: 'Photo saved to the order', prompt: 'Tap the frame to photograph the parcel at the door', hint: 'Simulates taking the hand-over photo' }}
          />
        ) : form.method === 'pin' ? (
          <View style={{ gap: spacing.md }}>
            <Text variant="subhead" color="textMuted">
              {`Ask ${first} for the 4-digit code in their app. Demo code is ${RECIPIENT_PIN}.`}
            </Text>
            <OTPInput value={form.pin} onChange={form.setPin} length={4} error={!!form.error} autoFocus={false} accessibilityLabel="Recipient PIN" />
            {form.error ? (
              <Text variant="footnote" color="danger" accessibilityLiveRegion="polite">
                {form.error}
              </Text>
            ) : null}
          </View>
        ) : (
          <SignaturePad strokes={form.strokes} onChange={form.setStrokes} label={`Signature · ${recipient}`} height={200} />
        )}
      </StaggerItem>
    </Screen>
  );
}

function Dropoff() {
  const { request, failed } = useActiveJob();
  if (!request) {
    return (
      <Screen header={{ title: 'Proof of delivery', back: true }} gap="xl" footer={failed ? undefined : <ButtonSkeleton />}>
        {failed ? (
          <EmptyState icon={PackageSearch} title="Nothing to deliver" message="Accept a request first, then hand the parcel over here." action={{ label: 'Back to home', onPress: () => router.replace('/rider') }} />
        ) : (
          <DropoffSkeleton />
        )}
      </Screen>
    );
  }
  return <DropoffBody request={request} />;
}

export function RiderDropoffScreen() {
  return <Dropoff />;
}

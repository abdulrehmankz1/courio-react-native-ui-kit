import { router } from 'expo-router';
import { Mail, MessageCircle, Phone, Send } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { Button, Chip, Dialog, Input, Screen, Text, toast, useDisclosure, useTheme } from '@/design-system';
import { StaggerItem, useSafeAction } from '@/motion';
import type { OrderStatus } from '@/services';

import { OrderAsync } from './components/OrderAsync';
import { OrderSummary, OrderSummarySkeleton } from './components/OrderSummary';
import { PhotoPicker, usePhotoUploads } from './components/PhotoPicker';
import { ReasonList, type Reason } from './components/ReasonList';
import { useRouteId, useTrackingData } from './hooks';
import { caseNumber } from './order-rules';

type Issue = 'damaged' | 'late' | 'wrong_item' | 'missing' | 'courier' | 'payment' | 'other';
type Contact = 'chat' | 'email' | 'phone';

const ISSUES: readonly Reason<Issue>[] = [
  { value: 'damaged', label: 'Parcel arrived damaged' },
  { value: 'late', label: 'Delivery was late', description: 'More than 15 minutes after the promised time' },
  { value: 'wrong_item', label: 'Wrong parcel delivered' },
  { value: 'missing', label: 'Parcel never arrived' },
  { value: 'courier', label: 'Problem with the courier' },
  { value: 'payment', label: 'Charged the wrong amount' },
  { value: 'other', label: 'Something else' },
];

// Issues about the parcel's condition only make sense once it has been handed over.
const AFTER_HANDOVER: readonly Issue[] = ['damaged', 'wrong_item', 'missing'];
const issuesFor = (status: OrderStatus) => (status === 'delivered' || status === 'returned' ? ISSUES : ISSUES.filter((i) => !AFTER_HANDOVER.includes(i.value)));

const CONTACTS = [
  { value: 'chat', label: 'In-app chat', icon: MessageCircle },
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'phone', label: 'Phone call', icon: Phone },
] as const;

type Errors = Partial<Record<'issue' | 'details', string>>;

export function ReportScreen() {
  const { spacing } = useTheme();
  const id = useRouteId();
  const state = useTrackingData(id);
  const uploads = usePhotoUploads(3);
  const confirm = useDisclosure();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [details, setDetails] = useState('');
  const [contact, setContact] = useState<Contact>('chat');
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const runOnce = useSafeAction();

  const review = () => {
    const next: Errors = {};
    if (!issue) next.issue = 'Choose what went wrong';
    if (details.trim().length < 15) next.details = 'Add a few details, at least 15 characters';
    setErrors(next);
    if (!next.issue && !next.details) confirm.open();
  };

  const send = () => {
    setSaving(true);
    runOnce(() => {
      setSaving(false);
      toast.success(state.data ? `Report sent · case ${caseNumber(state.data.order)}` : 'Report sent', contact === 'chat' ? 'An agent is joining the chat now.' : 'We reply within 2 hours, usually sooner.');
      if (contact === 'chat') router.replace('/help/support-chat');
      else router.back();
    }, 800);
  };

  // The same form renders while loading, with only the order summary as a skeleton.
  const form = (summary: ReactNode, status: OrderStatus) => (
    <>
      <StaggerItem index={0}>{summary}</StaggerItem>
      <StaggerItem index={1}>
        <ReasonList
          title="What went wrong?"
          reasons={issuesFor(status)}
          value={issue}
          onChange={(v) => {
            setIssue(v);
            setErrors((e) => ({ ...e, issue: undefined }));
          }}
          error={errors.issue}
        />
      </StaggerItem>
      <StaggerItem index={2} style={{ gap: spacing.lg }}>
        <Input
          label="Details"
          placeholder="What happened, and when did you notice?"
          multiline
          maxLength={600}
          value={details}
          onChangeText={setDetails}
          error={errors.details}
          counter
        />
        <PhotoPicker uploads={uploads} label="Photos (optional)" helper="Photos of the parcel or label help us resolve this faster." />
      </StaggerItem>
      <StaggerItem index={3} style={{ gap: spacing.sm }}>
        <Text variant="subhead" weight="semibold">
          How should we reach you?
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {CONTACTS.map((c) => (
            <Chip key={c.value} label={c.label} icon={c.icon} selected={contact === c.value} onPress={() => setContact(c.value)} />
          ))}
        </View>
      </StaggerItem>
    </>
  );

  return (
    <>
      <Screen
        header={{ title: 'Report a problem', back: true }}
        gap="xl"
        footer={state.data || state.loading ? <Button label="Send report" leftIcon={Send} loading={saving} disabled={uploads.uploading || !state.data} onPress={review} /> : undefined}
      >
        <OrderAsync state={state} skeleton={form(<OrderSummarySkeleton />, 'in_transit')}>
          {({ order }) => form(<OrderSummary order={order} />, order.status)}
        </OrderAsync>
      </Screen>
      <Dialog
        visible={confirm.visible}
        onClose={confirm.close}
        icon={Send}
        title="Send this report?"
        message={`We'll attach the timeline of ${state.data?.order.code ?? 'the order'}${uploads.photos.length ? ` and ${uploads.photos.length} photo${uploads.photos.length > 1 ? 's' : ''}` : ''}.`}
        actions={[
          { label: 'Edit', tone: 'cancel' },
          { label: 'Send report', tone: 'primary', onPress: send },
        ]}
      />
    </>
  );
}

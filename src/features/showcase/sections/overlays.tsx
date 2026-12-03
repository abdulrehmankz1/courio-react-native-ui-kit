import { Copy, Share2, Trash2, TriangleAlert } from 'lucide-react-native';

import { ActionSheet, BottomSheet, Button, Dialog, Text, toast, useDisclosure } from '@/design-system';

import { useMoney } from '@/store';

import { DemoRow } from '../components/DemoCard';
import type { ShowcaseSection } from '../types';

function Sheets() {
  const sheet = useDisclosure();
  const tall = useDisclosure();
  return (
    <>
      <DemoRow>
        <Button label="Bottom sheet" size="sm" fullWidth={false} variant="secondary" onPress={sheet.open} />
        <Button label="Snap points" size="sm" fullWidth={false} variant="secondary" onPress={tall.open} />
      </DemoRow>
      <BottomSheet visible={sheet.visible} onClose={sheet.close} title="Delivery options" snapPoints={[300]} footer={<Button label="Done" onPress={sheet.close} />}>
        <Text variant="body" color="textMuted">
          Drag the handle to dismiss. The spring and grabber follow the platform.
        </Text>
      </BottomSheet>
      <BottomSheet visible={tall.visible} onClose={tall.close} title="Two snap points" snapPoints={['35%', '75%']}>
        <Text variant="body" color="textMuted">
          Flick up to expand, down to collapse or dismiss.
        </Text>
      </BottomSheet>
    </>
  );
}

function Dialogs() {
  const info = useDisclosure();
  const danger = useDisclosure();
  const money = useMoney();
  return (
    <>
      <DemoRow>
        <Button label="Dialog" size="sm" fullWidth={false} variant="secondary" onPress={info.open} />
        <Button label="Destructive" size="sm" fullWidth={false} variant="secondary" onPress={danger.open} />
      </DemoRow>
      <Dialog visible={info.visible} onClose={info.close} title="Share your location?" message="Your courier can see where to meet you." actions={[{ label: 'Not now', tone: 'cancel' }, { label: 'Share', tone: 'primary', onPress: () => toast.success('Location shared') }]} />
      <Dialog visible={danger.visible} onClose={danger.close} tone="danger" icon={TriangleAlert} title="Cancel this delivery?" message={`A ${money.format(money.fromUsd(2))} fee applies once a courier is on the way.`} actions={[{ label: 'Keep delivery', tone: 'cancel' }, { label: 'Cancel delivery', tone: 'danger', onPress: () => toast.error('Delivery cancelled') }]} />
    </>
  );
}

function Actions() {
  const sheet = useDisclosure();
  return (
    <>
      <Button label="Action sheet" size="sm" fullWidth={false} variant="secondary" onPress={sheet.open} />
      <ActionSheet
        visible={sheet.visible}
        onClose={sheet.close}
        title="Parcel CR-48213"
        options={[
          { label: 'Copy tracking number', icon: Copy, onPress: () => toast.success('Copied') },
          { label: 'Share tracking link', icon: Share2, onPress: () => toast.comingSoon('Sharing') },
          { label: 'Cancel delivery', icon: Trash2, destructive: true, onPress: () => toast.error('Cancelled') },
        ]}
      />
    </>
  );
}

export const overlays: ShowcaseSection = {
  id: 'overlays',
  title: 'Sheets and dialogs',
  subtitle: 'iOS and Material styles, chosen per platform.',
  entries: [
    { id: 'sheet', title: 'BottomSheet', note: 'Draggable spring with snap points.', Demo: Sheets },
    { id: 'dialog', title: 'Dialog', Demo: Dialogs },
    { id: 'action', title: 'ActionSheet', Demo: Actions },
  ],
};

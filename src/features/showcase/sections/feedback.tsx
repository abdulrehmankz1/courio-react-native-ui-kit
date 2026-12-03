import { CloudOff, PackageOpen } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncView } from '@/components';
import { Button, EmptyState, Skeleton, SkeletonRow, SkeletonText, toast, useTheme } from '@/design-system';
import { delay, useService } from '@/services';

import { DemoRow } from '../components/DemoCard';
import type { ShowcaseSection } from '../types';

function Toasts() {
  return (
    <DemoRow>
      <Button label="Success" size="sm" fullWidth={false} variant="secondary" onPress={() => toast.success('Address saved')} />
      <Button label="Error" size="sm" fullWidth={false} variant="secondary" onPress={() => toast.error('Card declined', 'Try another method')} />
      <Button label="Warning" size="sm" fullWidth={false} variant="secondary" onPress={() => toast.warning('Courier is delayed')} />
      <Button label="Info" size="sm" fullWidth={false} variant="secondary" onPress={() => toast.info('Pickup at 3 pm')} />
      <Button label="Action" size="sm" fullWidth={false} variant="secondary" onPress={() => toast.show({ title: 'Parcel archived', action: { label: 'Undo', onPress: () => toast.info('Restored') } })} />
      <Button label="Coming soon" size="sm" fullWidth={false} variant="secondary" onPress={() => toast.comingSoon('Live chat')} />
    </DemoRow>
  );
}

function Skeletons() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
        <Skeleton circle={48} />
        <View style={{ flex: 1 }}>
          <SkeletonText lines={2} />
        </View>
      </View>
      <SkeletonRow />
    </View>
  );
}

function EmptyStates() {
  return <EmptyState compact icon={PackageOpen} title="No parcels yet" message="Your deliveries will show up here." action={{ label: 'Send a parcel', onPress: () => toast.comingSoon('Send') }} />;
}

function AsyncDemo() {
  const { spacing } = useTheme();
  const [fail, setFail] = useState(false);
  const state = useService(async () => {
    await delay(900);
    if (fail) throw new Error('offline');
    return ['Pickup confirmed', 'Courier assigned'];
  }, [fail]);
  return (
    <View style={{ gap: spacing.md }}>
      <AsyncView state={state}>{(items) => <EmptyState compact icon={CloudOff} title={items.join(' · ')} message="Loaded through useService and AsyncView." />}</AsyncView>
      <DemoRow>
        <Button label="Reload" size="sm" fullWidth={false} variant="outline" onPress={state.refetch} />
        <Button label={fail ? 'Make it succeed' : 'Make it fail'} size="sm" fullWidth={false} variant="outline" onPress={() => setFail((f) => !f)} />
      </DemoRow>
    </View>
  );
}

export const feedback: ShowcaseSection = {
  id: 'feedback',
  title: 'Feedback',
  subtitle: 'Toasts, loading, empty and error states.',
  entries: [
    { id: 'toast', title: 'toast', note: 'Drops from the top on iOS, snackbar on Android.', Demo: Toasts },
    { id: 'skeleton', title: 'Skeleton, SkeletonText, SkeletonRow', Demo: Skeletons },
    { id: 'empty', title: 'EmptyState', Demo: EmptyStates },
    { id: 'async', title: 'useService and AsyncView', note: 'Skeleton while loading, retry on error.', Demo: AsyncDemo },
  ],
};

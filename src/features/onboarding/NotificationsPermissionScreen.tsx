import { router } from 'expo-router';
import { BellRing, PackageCheck, Tag } from 'lucide-react-native';

import { haptic } from '@/motion';
import { useOnboardingStore } from '@/store';

import { NotificationArt } from './components/PermissionArt';
import { PermissionLayout } from './components/PermissionLayout';

const points = [
  { icon: BellRing, title: 'Courier is two stops away', text: 'A nudge just in time to meet them at the door.' },
  { icon: PackageCheck, title: 'Delivered, with proof', text: 'Photo and signature the moment your parcel lands.' },
  { icon: Tag, title: 'Offers, rarely', text: 'At most one deal a week. Turn it off in a tap.' },
] as const;

export function NotificationsPermissionScreen() {
  const setAsked = useOnboardingStore((s) => s.setNotificationsAsked);
  const complete = useOnboardingStore((s) => s.completeOnboarding);
  // Demo flow: call expo-notifications requestPermissionsAsync() here in a real app.
  const finish = (granted: boolean) => {
    setAsked(true);
    complete();
    if (granted) haptic('success');
    router.replace('/welcome');
  };
  return (
    <PermissionLayout
      art={<NotificationArt />}
      title="Know the moment it moves"
      message="Turn on notifications for live delivery updates. No spam, only what matters."
      points={points}
      allowLabel="Turn on notifications"
      onAllow={() => finish(true)}
      onSkip={() => finish(false)}
    />
  );
}

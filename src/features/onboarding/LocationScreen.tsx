import { router } from 'expo-router';
import { Clock3, MapPinned, ShieldCheck } from 'lucide-react-native';

import { haptic } from '@/motion';
import { useOnboardingStore } from '@/store';

import { LocationArt } from './components/PermissionArt';
import { PermissionLayout } from './components/PermissionLayout';

const points = [
  { icon: MapPinned, title: 'Pickup set for you', text: 'Your current address fills in automatically.' },
  { icon: Clock3, title: 'Sharper arrival times', text: 'ETAs use your real distance, not a guess.' },
  { icon: ShieldCheck, title: 'Only while you use Courio', text: 'We never track you in the background or sell location data.' },
] as const;

export function LocationScreen() {
  const setAsked = useOnboardingStore((s) => s.setLocationAsked);
  // Demo flow: request expo-location permissions here in a real app.
  const proceed = (granted: boolean) => {
    setAsked(true);
    if (granted) haptic('success');
    router.push('/enable-notifications');
  };
  return (
    <PermissionLayout
      art={<LocationArt />}
      title="Deliveries start where you are"
      message="Allow location access to set pickups automatically and see couriers near you."
      points={points}
      allowLabel="Allow location access"
      onAllow={() => proceed(true)}
      onSkip={() => proceed(false)}
      footnote="You can change this any time in your device settings."
    />
  );
}

import { Fingerprint, ScanFace } from 'lucide-react-native';

import { platformSelect } from '@/design-system';
import { DEMO_MODE } from '@/services';

const face = { kind: 'face', name: 'Face ID', title: 'Face ID', icon: ScanFace, scanning: 'Scanning face', done: 'Face recognised', hint: 'Hold still and look at your phone…' } as const;
const fingerprint = { kind: 'fingerprint', name: 'fingerprint', title: 'Fingerprint', icon: Fingerprint, scanning: 'Scanning fingerprint', done: 'Fingerprint recognised', hint: 'Rest your finger on the sensor…' } as const;

export type BiometricKind = (typeof face | typeof fingerprint)['kind'];

export const biometric = platformSelect<typeof face | typeof fingerprint>({
  ios: face,
  android: fingerprint,
  web: face,
});

// The unlock is simulated (no expo-local-authentication), so it is offered only in demo mode and never skips the PIN in a release build.
export const biometricAvailable = DEMO_MODE;

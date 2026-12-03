export type PermissionId = 'location' | 'notifications' | 'camera' | 'contacts' | 'biometrics';

export type PermissionInfo = { id: PermissionId; title: string; why: string; where: string; ifDenied: string };

// Demo placeholders: the kit simulates these prompts; describe the permissions your build really requests.
export const permissions: readonly PermissionInfo[] = [
  {
    id: 'location',
    title: 'Location',
    why: 'Finds pickup addresses near you, shows nearby couriers and, for riders, shares live position during an active delivery.',
    where: 'Onboarding, Send a parcel, Live tracking, Rider mode',
    ifDenied: 'Type addresses by hand; live tracking of your own position is off.',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    why: 'Tells you when a courier is assigned, is nearby, or has delivered, and alerts riders to new jobs.',
    where: 'Onboarding, Settings > Notifications',
    ifDenied: 'Check order status inside the app instead.',
  },
  {
    id: 'camera',
    title: 'Camera',
    why: 'Scans parcel and locker codes, takes proof-of-delivery photos and, for riders, captures ID documents.',
    where: 'Scan, Proof of delivery, Insurance claims, Rider documents',
    ifDenied: 'Enter codes by hand or pick photos from your library.',
  },
  {
    id: 'contacts',
    title: 'Contacts',
    why: 'Fills in recipient names and phone numbers. Matching happens on your device only.',
    where: 'Address book, Send a parcel > Recipient',
    ifDenied: 'Type recipient details yourself.',
  },
  {
    id: 'biometrics',
    title: 'Face ID or fingerprint',
    why: 'Unlocks the app and confirms payouts without typing your PIN. Your biometric data never leaves the device.',
    where: 'App lock, Settings > Security',
    ifDenied: 'Use your app PIN instead.',
  },
];

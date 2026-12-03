import type { AccountKind, AppRole } from '@/store';

export const roleForAccount = (kind: AccountKind): AppRole => (kind === 'rider' ? 'rider' : 'customer');

// Where a freshly signed-in user lands: riders finish rider setup, everyone else starts on home.
export const landingFor = ({ kind, role, signup }: { kind: AccountKind; role: AppRole; signup: boolean }) => {
  if (signup && kind === 'rider') return '/rider/onboarding' as const;
  if (role === 'rider') return '/rider' as const;
  return '/home' as const;
};

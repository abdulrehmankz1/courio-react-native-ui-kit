import { getCurrentUser, initials, useService, type User } from '@/services';
import { useProfileStore } from '@/store';

export function useProfile() {
  const state = useService(getCurrentUser, []);
  const overrides = useProfileStore((s) => s.overrides);
  const avatar = useProfileStore((s) => s.avatar);
  const base = state.data;
  let user: User | undefined;
  if (base) {
    const firstName = overrides.firstName ?? base.firstName;
    const lastName = overrides.lastName ?? base.name.replace(base.firstName, '').trim();
    const name = `${firstName} ${lastName}`.trim();
    user = { ...base, ...overrides, firstName, name, initials: initials(name) };
  }
  return { state, user, avatar };
}

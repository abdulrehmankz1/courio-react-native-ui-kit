import { getLanguages, useService } from '@/services';
import { useOnboardingStore } from '@/store';

export function useLanguages() {
  const state = useService(getLanguages, []);
  const code = useOnboardingStore((s) => s.languageCode);
  const setLanguage = useOnboardingStore((s) => s.setLanguage);
  const current = state.data?.find((l) => l.code === code);
  return { state, code, setLanguage, current };
}

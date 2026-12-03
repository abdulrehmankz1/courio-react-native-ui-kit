import { haptic } from '@/motion';
import { useRoleStore } from '@/store';

export function useOnline() {
  const online = useRoleStore((s) => s.riderOnline);
  const setRiderOnline = useRoleStore((s) => s.setRiderOnline);
  const setOnline = (next: boolean) => {
    haptic(next ? 'success' : 'medium');
    setRiderOnline(next);
  };
  return { online, setOnline };
}

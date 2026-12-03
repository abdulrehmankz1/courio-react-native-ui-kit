import { useNow } from '@/motion';

export function useElapsedSeconds(since: number | null, intervalMs = 1000) {
  const now = useNow(intervalMs, since !== null);
  return since === null ? 0 : Math.max(0, (now - since) / 1000);
}

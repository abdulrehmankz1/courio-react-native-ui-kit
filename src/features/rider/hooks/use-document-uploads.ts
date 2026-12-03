import { useCallback, useEffect, useRef, useState } from 'react';

import { haptic } from '@/motion';
import type { RiderDocument } from '@/services';

const TICK_MS = 140;

export type DocumentWithProgress = RiderDocument & { progress: number };

export function useDocumentUploads(initial: readonly RiderDocument[], onDone?: (doc: RiderDocument) => void) {
  const [docs, setDocs] = useState<DocumentWithProgress[]>(() => initial.map((d) => ({ ...d, progress: d.status === 'uploading' ? 0.1 : 1 })));
  const timers = useRef(new Map<string, ReturnType<typeof setInterval>>());
  const done = useRef(onDone);
  const latest = useRef(docs);
  useEffect(() => {
    done.current = onDone;
    latest.current = docs;
  });

  const patch = useCallback((id: string, next: Partial<DocumentWithProgress>) => setDocs((all) => all.map((d) => (d.id === id ? { ...d, ...next } : d))), []);

  const stop = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) clearInterval(timer);
    timers.current.delete(id);
  }, []);

  const start = useCallback(
    (id: string) => {
      stop(id);
      patch(id, { status: 'uploading', progress: 0.04, note: undefined });
      let value = 0.04;
      timers.current.set(
        id,
        setInterval(() => {
          value = Math.min(1, value + 0.05 + Math.random() * 0.09);
          if (value < 1) {
            patch(id, { progress: value });
            return;
          }
          stop(id);
          patch(id, { status: 'in_review', progress: 1 });
          haptic('success');
          const finished = latest.current.find((d) => d.id === id);
          if (finished) done.current?.({ ...finished, status: 'in_review' });
        }, TICK_MS),
      );
    },
    [patch, stop],
  );

  const cancel = useCallback(
    (id: string) => {
      stop(id);
      patch(id, { status: 'missing', progress: 0 });
    },
    [patch, stop],
  );

  useEffect(() => {
    const active = timers.current;
    return () => active.forEach((t) => clearInterval(t));
  }, []);

  return { docs, start, cancel };
}

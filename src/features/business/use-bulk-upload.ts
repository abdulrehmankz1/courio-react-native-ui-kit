import { useCallback, useEffect, useRef, useState } from 'react';

import { toast } from '@/design-system';

import { advanceFile, nextSample, type BulkFile } from './bulk-upload';

const TICK_MS = 140;

export function useBulkUpload() {
  const [files, setFiles] = useState<BulkFile[]>([]);
  const cursor = useRef(0);
  const busy = files.some((f) => f.status !== 'done');

  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => setFiles((list) => list.map(advanceFile)), TICK_MS);
    return () => clearInterval(timer);
  }, [busy]);

  const add = useCallback(() => {
    const sample = nextSample(files);
    if (!sample) {
      toast.info('Already added', 'Every sample file is in this batch. Remove one to add it again.');
      return;
    }
    const id = `${sample.name}-${cursor.current}`;
    cursor.current += 1;
    setFiles((list) => (list.some((f) => f.name === sample.name) ? list : [...list, { ...sample, id, progress: 0, status: 'uploading' }]));
  }, [files]);

  const remove = useCallback((id: string) => setFiles((list) => list.filter((f) => f.id !== id)), []);
  const clear = useCallback(() => setFiles([]), []);

  return { files, add, remove, clear, busy };
}

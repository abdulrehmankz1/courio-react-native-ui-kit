import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

import { toast } from '@/design-system';
import { haptic } from '@/motion';

import type { ShareTarget } from './share-target';
import { shareViewAsImage, type ShareImageOptions, type ShareOutcome } from './share-image';

export function useShareAsImage(ref: RefObject<ShareTarget | null>, options: ShareImageOptions) {
  const [sharing, setSharing] = useState(false);
  const busy = useRef(false);
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  const share = useCallback(async (): Promise<ShareOutcome> => {
    if (busy.current) return 'failed';
    busy.current = true;
    setSharing(true);
    haptic('light');
    const opts = latest.current;
    try {
      const outcome = await shareViewAsImage(ref.current, opts);
      if (outcome === 'downloaded') toast.success('Image saved', opts.fileName);
      else if (outcome === 'copied') toast.info('Details copied', 'Image sharing is not available here, so the text was copied instead.');
      else if (outcome === 'failed') toast.error('Could not share', 'Please try again in a moment.');
      return outcome;
    } catch {
      toast.error('Could not share', 'Please try again in a moment.');
      return 'failed';
    } finally {
      busy.current = false;
      setSharing(false);
    }
  }, [ref]);

  return { share, sharing };
}

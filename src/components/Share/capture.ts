import { Platform } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import type { ShareTarget } from './share-target';

// iOS renders off-screen views reliably only through renderInContext.
export const captureView = (view: ShareTarget): Promise<string | null> =>
  captureRef(view, { format: 'png', quality: 1, result: 'tmpfile', useRenderInContext: Platform.OS === 'ios' });

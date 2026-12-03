import type { ShareTarget } from './share-target';

// Web capture needs the optional html2canvas-pro peer, which the kit does not ship; sharing falls back to text.
export const captureView = async (_view: ShareTarget): Promise<string | null> => null;

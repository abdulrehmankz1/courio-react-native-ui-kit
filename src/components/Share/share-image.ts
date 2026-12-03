import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { toast } from '@/design-system';

import { captureView } from './capture';
import type { ShareTarget } from './share-target';

export type ShareImageOptions = { title: string; text: string; fileName: string };

export type ShareOutcome = 'shared' | 'web-shared' | 'downloaded' | 'copied' | 'failed';

const safeCapture = async (view: ShareTarget | null) => {
  if (!view) return null;
  try {
    return await captureView(view);
  } catch {
    return null;
  }
};

async function shareOnWeb(uri: string, { title, text, fileName }: ShareImageOptions) {
  const nav = typeof navigator === 'undefined' ? undefined : navigator;
  if (!nav?.share || typeof File === 'undefined') return false;
  try {
    const blob = await (await fetch(uri)).blob();
    const file = new File([blob], fileName, { type: 'image/png' });
    if (nav.canShare && !nav.canShare({ files: [file] })) return false;
    await nav.share({ files: [file], title, text });
    return true;
  } catch {
    return false;
  }
}

function download(uri: string, fileName: string) {
  if (typeof document === 'undefined') return false;
  const link = document.createElement('a');
  link.href = uri;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  return true;
}

const copy = async (text: string) => {
  try {
    return await Clipboard.setStringAsync(text);
  } catch {
    return false;
  }
};

// Deep link into the app (exp:// in Expo Go, courio:// in builds); a web preview link needs a backend.
export const appLink = (path: string) => Linking.createURL(path);

export async function copyShareText(text: string, title: string) {
  if (await copy(text)) toast.success(title);
  else toast.error('Could not copy', text);
}

// Native share sheet with a PNG first; then Web Share with a File, a PNG download, and finally the text on the clipboard.
export async function shareViewAsImage(view: ShareTarget | null, options: ShareImageOptions): Promise<ShareOutcome> {
  const uri = await safeCapture(view);
  if (uri && Platform.OS !== 'web' && (await Sharing.isAvailableAsync().catch(() => false))) {
    await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: options.title });
    return 'shared';
  }
  if (uri && Platform.OS === 'web') {
    if (await shareOnWeb(uri, options)) return 'web-shared';
    if (download(uri, options.fileName)) return 'downloaded';
  }
  return (await copy(options.text)) ? 'copied' : 'failed';
}

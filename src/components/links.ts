import { Linking, Platform } from 'react-native';

import { toast } from '@/design-system';

// Kit placeholders: point these at your own repo, inbox and store listings.
export const APP_LINKS = {
  repo: 'https://github.com/abdulrehmankz1/courio-react-native-ui-kit',
  supportEmail: 'support@courio.example',
  appStore: 'https://example.com/store/ios/courio',
  playStore: 'https://example.com/store/android/courio',
  trackWeb: 'https://courio.example/track',
} as const;

// Caption under a tracking code on share cards.
export const TRACK_CAPTION = `Track at ${APP_LINKS.trackWeb.replace(/^https:\/\//, '')} or in the Courio app`;

export const DEVELOPER = {
  name: 'Abdul Rehman',
  github: 'abdulrehmankz1',
  githubUrl: 'https://github.com/abdulrehmankz1',
  copyright: '© 2026 Abdul Rehman',
  license: 'MIT',
} as const;

export const storeUrl = (os: string = Platform.OS) => (os === 'ios' ? APP_LINKS.appStore : APP_LINKS.playStore);

export const telUrl = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

export const mailUrl = (to: string, subject?: string) => `mailto:${to}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;

// Opens a URL outside the app; when nothing can handle it, the user still sees where it points.
export async function openExternal(url: string, fallback: { title: string; message?: string; tone?: 'info' | 'error' }) {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    toast[fallback.tone ?? 'info'](fallback.title, fallback.message ?? url);
    return false;
  }
}

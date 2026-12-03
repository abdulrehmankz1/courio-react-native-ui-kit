import { DEMO_MODE } from '@/services';
import { pinVault, useAuthStore } from '@/store';

import { DEMO_PIN } from './api';

export const PIN_LENGTH = 4;

// 'missing': no PIN can be checked (vault lost after a backup restore or keystore reset), so only a password sign-in recovers.
export type PinCheck = 'match' | 'mismatch' | 'missing';

export async function checkPin(entry: string, { pinSet = useAuthStore.getState().pinSet, demo = DEMO_MODE } = {}): Promise<PinCheck> {
  let stored: string | null;
  try {
    stored = await pinVault.read();
  } catch {
    return 'missing';
  }
  if (stored !== null) return entry === stored ? 'match' : 'mismatch';
  // The public demo PIN only stands in before the user sets a PIN, and only in demo mode.
  if (pinSet || !demo) return 'missing';
  return entry === DEMO_PIN ? 'match' : 'mismatch';
}

export const verifyPin = async (entry: string, opts?: { pinSet?: boolean; demo?: boolean }) => (await checkPin(entry, opts)) === 'match';

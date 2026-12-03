import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

import { sound } from '../sound';
import type { SoundId } from '../sounds';

// Every player created by the module (see the expo-audio mock in jest.setup.ts), oldest first.
export function createdPlayers(): AudioPlayer[] {
  return jest.mocked(createAudioPlayer).mock.results.map((r) => r.value as AudioPlayer);
}

export const playerFor = (id: SoundId) => sound.player(id);

export const isPlaying = (id: SoundId) => !!sound.player(id)?.playing;

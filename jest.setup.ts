import { freezeClock } from './src/services/time';
import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';
import 'react-native-gesture-handler/jestSetup';

// Tests run on the fixed instant the fixtures and expectations were written against.
freezeClock('2026-12-02T10:30:00-05:00');

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
require('react-native-reanimated').setUpTests();

// Fails a test that reads or writes a shared value during render; reads inside reanimated/mock (it runs every animated worklet in render) are mock-only and skipped.
const RENDER_ACCESS = /\[Reanimated\] (Reading from|Writing to) `value` during component render/;
const REANIMATED_MOCK_FRAME = /react-native-reanimated[\\/](src|lib[\\/]\w+)[\\/]mock\./;
const renderAccess: string[] = [];
const consoleWarn = console.warn.bind(console);
console.warn = (...args: unknown[]) => {
  if (typeof args[0] === 'string' && RENDER_ACCESS.test(args[0])) {
    const stack = new Error(args[0].split('\n')[0]).stack ?? args[0];
    if (!REANIMATED_MOCK_FRAME.test(stack)) renderAccess.push(stack);
  }
  consoleWarn(...args);
};
afterEach(() => {
  if (!renderAccess.length) return;
  const [first] = renderAccess.splice(0);
  throw new Error(`Shared value accessed during render:\n${first}`);
});

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy', Soft: 'soft', Rigid: 'rigid' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('expo-audio', () => {
  class MockAudioPlayer {
    source: unknown;
    volume = 1;
    loop = false;
    playing = false;
    currentTime = 0;
    removed = false;
    constructor(source: unknown) {
      this.source = source;
    }
    play = jest.fn(() => {
      this.playing = true;
    });
    pause = jest.fn(() => {
      this.playing = false;
    });
    seekTo = jest.fn(async (seconds: number) => {
      this.currentTime = seconds;
    });
    remove = jest.fn(() => {
      this.playing = false;
      this.removed = true;
    });
  }
  return {
    createAudioPlayer: jest.fn((source: unknown) => new MockAudioPlayer(source)),
    setAudioModeAsync: jest.fn(() => Promise.resolve()),
    setIsAudioActiveAsync: jest.fn(() => Promise.resolve()),
  };
});

jest.mock('expo-system-ui', () => ({
  setBackgroundColorAsync: jest.fn(() => Promise.resolve()),
  getBackgroundColorAsync: jest.fn(() => Promise.resolve(null)),
}));

jest.mock('expo-blur', () => {
  const { View } = require('react-native');
  return { BlurView: View };
});

jest.mock('expo-linear-gradient', () => {
  const { View } = require('react-native');
  return { LinearGradient: View };
});

jest.mock('expo-clipboard', () => {
  let text = '';
  return {
    setStringAsync: jest.fn(async (value: string) => {
      text = value;
      return true;
    }),
    getStringAsync: jest.fn(async () => text),
    hasStringAsync: jest.fn(async () => text.length > 0),
  };
});

jest.mock('react-native-view-shot', () => ({
  captureRef: jest.fn(async () => 'file:///tmp/courio-share.png'),
  releaseCapture: jest.fn(),
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));

jest.mock('expo-secure-store', () => {
  const vault = new Map<string, string>();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
    isAvailableAsync: jest.fn(async () => true),
    getItemAsync: jest.fn(async (key: string) => vault.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      vault.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      vault.delete(key);
    }),
  };
});

jest.mock('react-native-safe-area-context', () => require('./src/test-utils/safe-area-mock').safeAreaMock);

// React Native's Jest preset reports fontScale 2; tests default to a phone at standard text size (402×874 @3x).
const { Dimensions } = require('react-native');
const phone = { width: 402, height: 874, scale: 3, fontScale: 1 };
Dimensions.set({ window: phone, screen: phone });

import { AccessibilityInfo } from 'react-native';

import { useDeviceAccessibility } from '@/accessibility';
import { usePreferencesStore } from '@/store';
import { act, fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

import { AccessibilityScreen } from '../AccessibilityScreen';

jest.setTimeout(60_000);

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

const toggle = (name: string) => fireEvent.press(screen.getByRole('switch', { name }));

describe.each([
  ['light', {}],
  ['dark', {}],
  ['light', { highContrast: true }],
] as const)('AccessibilityScreen (%s %o)', (scheme, a11y) => {
  it('groups options into the four sections', async () => {
    await renderWithProviders(<AccessibilityScreen />, { scheme, a11y });
    for (const heading of ['Text size', 'Vision & screen reader', 'Motor', 'Hearing', 'Cognitive']) expect(screen.getByRole('header', { name: heading })).toBeTruthy();
    for (const name of ['Bold text', 'High contrast', 'Status icons', 'Larger targets', 'Tap instead of swipe or hold', 'Haptic feedback', 'Visual alerts', 'Simple mode', 'Reduce motion']) expect(screen.getByRole('switch', { name })).toBeTruthy();
    expect(screen.getByText('Your parcel is 8 minutes away')).toBeTruthy();
    expect(screen.getByRole('switch', { name: 'High contrast' }).props.accessibilityState.checked).toBe(!!('highContrast' in a11y && a11y.highContrast));
  });
});

it('every toggle writes its preference', async () => {
  await renderWithProviders(<AccessibilityScreen />);
  await toggle('Bold text');
  await toggle('High contrast');
  await toggle('Larger targets');
  await toggle('Tap instead of swipe or hold');
  await toggle('Visual alerts');
  await toggle('Status icons');
  await toggle('Simple mode');
  expect(usePreferencesStore.getState()).toMatchObject({ boldText: true, highContrast: true, largerTargets: true, tapAlternatives: true, visualAlerts: true, statusIcons: true, simpleMode: true, motion: 'reduced' });
  expect(screen.getByRole('button', { name: 'Test visual alert' })).toBeTruthy();
});

it('screen reader mode segments switch between auto, on and off', async () => {
  await renderWithProviders(<AccessibilityScreen />);
  await fireEvent.press(screen.getByRole('tab', { name: 'On' }));
  expect(usePreferencesStore.getState().screenReaderMode).toBe('on');
  await fireEvent.press(screen.getByRole('tab', { name: 'Off' }));
  expect(usePreferencesStore.getState().screenReaderMode).toBe('off');
});

it('suggests screen reader mode when a screen reader is detected', async () => {
  await renderWithProviders(<AccessibilityScreen />);
  expect(screen.queryByText('Turn on screen reader mode?')).toBeNull();
  await act(() => useDeviceAccessibility.setState({ screenReader: true }));
  expect(screen.getByText('Turn on screen reader mode?')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Turn on' }));
  expect(usePreferencesStore.getState()).toMatchObject({ screenReaderMode: 'on', tapAlternatives: true, statusIcons: true, screenReaderPromptSeen: true });
  expect(screen.queryByText('Turn on screen reader mode?')).toBeNull();
});

it('"Not now" hides the suggestion for good', async () => {
  await renderWithProviders(<AccessibilityScreen />);
  await act(() => useDeviceAccessibility.setState({ screenReader: true }));
  await fireEvent.press(screen.getByRole('button', { name: 'Not now' }));
  expect(usePreferencesStore.getState()).toMatchObject({ screenReaderMode: 'auto', screenReaderPromptSeen: true });
});

it('Match my device copies the OS settings', async () => {
  (AccessibilityInfo.isBoldTextEnabled as jest.Mock).mockResolvedValueOnce(true);
  (AccessibilityInfo.isDarkerSystemColorsEnabled as jest.Mock).mockResolvedValueOnce(true);
  await renderWithProviders(<AccessibilityScreen />, { motion: 'full', a11y: { screenReaderMode: 'off' } });
  await fireEvent.press(screen.getByRole('button', { name: 'Match my device' }));
  await act(async () => undefined);
  expect(usePreferencesStore.getState()).toMatchObject({ boldText: true, highContrast: true, screenReaderMode: 'auto', motion: 'system' });
});

it('reset turns every option off', async () => {
  await renderWithProviders(<AccessibilityScreen />, { a11y: { boldText: true, largerTargets: true } });
  await fireEvent.press(screen.getByRole('button', { name: 'Reset accessibility settings' }));
  expect(usePreferencesStore.getState()).toMatchObject({ boldText: false, largerTargets: false });
});

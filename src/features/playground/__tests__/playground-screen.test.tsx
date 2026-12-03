import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';

import { CUSTOM_THEME_NAME, customTheme, Text, themePresets, useTheme, type CustomBrand } from '@/design-system';
import { useCustomThemeStore } from '@/store/custom-theme';
import { usePreferencesStore } from '@/store/preferences';
import { act } from '@/test-utils';
import { advanceTime, fireEvent, renderRoute, renderScreen, resetAppState, screen } from '@/test-utils/router';

import { PlaygroundScreen } from '../PlaygroundScreen';
import { DEFAULT_BRAND, themeSnippet } from '../model';

const VIOLET: CustomBrand = { ...DEFAULT_BRAND, primary: '#7C3AED' };

// Shows the app theme's fill outside the draft preview scope.
function AppFill() {
  return <Text testID="app-fill">{useTheme().colors.primaryFill}</Text>;
}

async function renderPlayground() {
  await renderScreen(
    <>
      <PlaygroundScreen />
      <AppFill />
    </>,
    { settle: 100 },
  );
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  useCustomThemeStore.setState({ brand: null });
  jest.clearAllMocks();
  jest.useRealTimers();
});

describe.each(['light', 'dark'] as const)('route in %s', (scheme) => {
  test('renders /settings/playground', async () => {
    await renderRoute('/settings/playground', { scheme });
    expect(screen.getAllByText('Theme playground').length).toBeGreaterThan(0);
    expect(screen.getByLabelText('Brand colour')).toBeTruthy();
    expect(screen.getByText('Label on primary fill')).toBeTruthy();
  }, 20_000);
});

describe('playground', () => {
  test('edits stay in the draft until Apply', async () => {
    await renderPlayground();
    const appFill = themePresets.courio.light.primaryFill;
    expect(screen.getByTestId('app-fill')).toHaveTextContent(appFill);

    await fireEvent.changeText(screen.getByLabelText('Brand colour'), '#7c3aed');
    await fireEvent.press(screen.getByText('Cool'));
    await advanceTime(50);

    expect(screen.getByTestId('app-fill')).toHaveTextContent(appFill);
    expect(usePreferencesStore.getState().preset).toBe('courio');
    expect(useCustomThemeStore.getState().brand).toBeNull();
    expect(screen.getByText(/createTheme/)).toHaveTextContent(/#7C3AED/);
  });

  test('typing a 6-digit colour does not apply its 3-digit prefix, and a short one applies on blur', async () => {
    await renderPlayground();
    const field = screen.getByLabelText('Brand colour');
    await fireEvent.changeText(field, '#FF6');
    await advanceTime(50);
    expect(screen.getByText(/createTheme/)).not.toHaveTextContent(/#FFFF66/);
    await fireEvent(field, 'blur');
    await advanceTime(50);
    expect(screen.getByText(/createTheme/)).toHaveTextContent(/#FFFF66/);
  });

  test('Apply sets, persists and themes the app with the custom brand', async () => {
    await renderPlayground();
    await fireEvent.changeText(screen.getByLabelText('Brand colour'), '7C3AED');
    await fireEvent.press(screen.getByText('Apply to app'));
    await advanceTime(50);

    expect(useCustomThemeStore.getState().brand).toEqual(VIOLET);
    expect(usePreferencesStore.getState().preset).toBe(CUSTOM_THEME_NAME);
    expect(screen.getByTestId('app-fill')).toHaveTextContent(customTheme(VIOLET).light.primaryFill);
    expect(screen.getByText('Applied to app')).toBeTruthy();

    const stored = await AsyncStorage.getItem('courio.custom-theme.v1');
    expect(JSON.parse(stored ?? '{}').state.brand).toEqual(VIOLET);
  });

  test('a stored custom theme is restored on launch', async () => {
    await AsyncStorage.setItem('courio.custom-theme.v1', JSON.stringify({ state: { brand: VIOLET }, version: 0 }));
    await act(async () => {
      await useCustomThemeStore.persist.rehydrate();
    });
    expect(useCustomThemeStore.getState().brand).toEqual(VIOLET);
  });

  test('Copy code puts the createTheme snippet on the clipboard', async () => {
    await renderPlayground();
    await fireEvent.changeText(screen.getByLabelText('Brand colour'), '#7C3AED');
    await fireEvent.press(screen.getByText('Copy code'));
    await advanceTime(50);
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith(themeSnippet(VIOLET));
  });

  test('invalid hex shows an error and keeps the last valid colour', async () => {
    await renderPlayground();
    await fireEvent.changeText(screen.getByLabelText('Brand colour'), '#12');
    await advanceTime(50);
    expect(screen.getByText(/Enter a hex colour like/)).toBeTruthy();
    expect(screen.getByText(/createTheme/)).toHaveTextContent(new RegExp(DEFAULT_BRAND.primary));
  });

  test('Reset returns the draft to the defaults', async () => {
    await renderPlayground();
    await fireEvent.changeText(screen.getByLabelText('Brand colour'), '#7C3AED');
    await fireEvent.press(screen.getByText('Reset'));
    await advanceTime(50);
    expect(screen.getByLabelText('Brand colour').props.value).toBe(DEFAULT_BRAND.primary);
  });
});

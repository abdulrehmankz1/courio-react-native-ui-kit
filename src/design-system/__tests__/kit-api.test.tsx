import { Platform, Text } from 'react-native';

import { Column, isNative, Spacer, supportsRipple, useContentInsetBottom, useIllustrationPalette, useThemeScope } from '@/design-system';
import { renderHook, renderWithProviders, resetAppState, screen } from '@/test-utils';

// Public kit API the demo screens do not use; these tests keep it exported and working.
beforeEach(() => resetAppState());

describe('documented kit API', () => {
  it('renders Column and Spacer', async () => {
    await renderWithProviders(
      <Column gap="md">
        <Text>First</Text>
        <Spacer size="lg" />
        <Spacer flex />
        <Text>Second</Text>
      </Column>,
    );
    expect(screen.getByText('First')).toBeOnTheScreen();
    expect(screen.getByText('Second')).toBeOnTheScreen();
  });

  it('reports the platform flags', () => {
    expect(isNative).toBe(Platform.OS !== 'web');
    expect(typeof supportsRipple).toBe('boolean');
  });

  it('exposes the theme hooks', async () => {
    const { result } = await renderHook(() => ({ inset: useContentInsetBottom(), palette: useIllustrationPalette(), dark: useThemeScope('dark') }));
    expect(result.current.inset).toBeGreaterThan(0);
    expect(result.current.palette).toBeTruthy();
    expect(result.current.dark.isDark).toBe(true);
  });
});

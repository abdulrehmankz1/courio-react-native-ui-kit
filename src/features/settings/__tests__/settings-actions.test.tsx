import { usePreferencesStore } from '@/store';
import { advanceTime, fireEvent, renderRoute, resetAppState, screen } from '@/test-utils/router';

jest.setTimeout(60_000);

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

test('settings has one sun/moon appearance control', async () => {
  await renderRoute('/settings', { scheme: 'light' });
  expect(screen.getAllByRole('switch', { name: 'Dark mode' })).toHaveLength(1);
  expect(screen.queryByLabelText('Color mode')).toBeNull();
  await fireEvent.press(screen.getByRole('switch', { name: 'Dark mode' }));
  expect(usePreferencesStore.getState().theme).toBe('dark');
  await fireEvent(screen.getByLabelText('Match system appearance'), 'valueChange', true);
  expect(usePreferencesStore.getState().theme).toBe('system');
});

test('App PIN opens the PIN flow and privacy has its own screen', async () => {
  const router = await renderRoute('/settings/security');
  await fireEvent.press(screen.getByText('App PIN'));
  await advanceTime(600);
  expect(router.getPathname()).toBe('/set-pin');
  const again = await renderRoute('/settings/security');
  await fireEvent.press(screen.getByText('Privacy and data'));
  await advanceTime(600);
  expect(again.getPathname()).toBe('/settings/privacy');
});

import { useProfileStore } from '@/store';
import { advanceTime, fireEvent, renderRoute, resetAppState, screen } from '@/test-utils/router';

jest.setTimeout(20_000);

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

test('profile setup and edit profile share one persisted profile', async () => {
  await renderRoute('/profile-setup', { motion: 'reduced' });
  await fireEvent.changeText(screen.getByLabelText('First name'), 'Amara');
  await fireEvent.changeText(screen.getByLabelText('Last name'), 'Okafor');
  await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
  await advanceTime(500);
  expect(useProfileStore.getState().overrides).toMatchObject({ firstName: 'Amara', lastName: 'Okafor' });

  await renderRoute('/profile/edit', { motion: 'reduced' });
  expect(screen.getByDisplayValue('Amara')).toBeOnTheScreen();
  expect(screen.getByDisplayValue('Okafor')).toBeOnTheScreen();
});

import { useInboxStore, useProfileStore } from '@/store';
import { notifications } from '@/services/fixtures/notifications';
import { advanceTime, renderRoute, resetAppState, screen } from '@/test-utils/router';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  useInboxStore.getState().reset();
  jest.useRealTimers();
});

test('Home greets the user with the profile they entered', async () => {
  useProfileStore.getState().updateProfile({ firstName: 'Ana', lastName: 'Tester', email: 'ana@example.com' });
  await renderRoute('/home');
  expect(screen.getByText('Hi Ana, sending from')).toBeOnTheScreen();
  expect(screen.getByLabelText('Open profile, Ana Tester')).toBeOnTheScreen();
});

test('the bell badge follows the shared read state', async () => {
  await renderRoute('/home');
  expect(screen.getByLabelText(/Notifications, \d+ unread/)).toBeOnTheScreen();
  useInboxStore.getState().markRead(notifications.map((n) => n.id));
  await advanceTime(10);
  expect(screen.getByLabelText('Notifications')).toBeOnTheScreen();
});

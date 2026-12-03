import { router } from 'expo-router';

import { AppErrorFallback } from '@/components';
import { fireEvent, renderWithProviders, screen } from '@/test-utils';

jest.mock('expo-router', () => ({ ...jest.requireActual('expo-router'), router: { replace: jest.fn() } }));

describe('AppErrorFallback', () => {
  test('a render crash shows a themed retry screen instead of a blank window', async () => {
    const retry = jest.fn(() => Promise.resolve());
    await renderWithProviders(<AppErrorFallback error={new Error('Boom')} retry={retry} />);
    expect(screen.getByText('Something went wrong')).toBeOnTheScreen();
    await fireEvent.press(screen.getByText('Try again'));
    expect(retry).toHaveBeenCalled();
    await fireEvent.press(screen.getByText('Go home'));
    expect(router.replace).toHaveBeenCalledWith('/');
  });
});

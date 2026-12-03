import { router } from 'expo-router';

import { goBack } from '../components/Header.shared';

jest.mock('expo-router', () => ({ router: { canGoBack: jest.fn(), back: jest.fn(), replace: jest.fn() } }));

const mocked = jest.mocked(router);

beforeEach(() => jest.clearAllMocks());

test('goes back when the stack has history', () => {
  mocked.canGoBack.mockReturnValue(true);
  goBack();
  expect(mocked.back).toHaveBeenCalledTimes(1);
  expect(mocked.replace).not.toHaveBeenCalled();
});

test('a screen opened by deep link without history falls back to the launch route instead of an unhandled GO_BACK', () => {
  mocked.canGoBack.mockReturnValue(false);
  goBack();
  expect(mocked.back).not.toHaveBeenCalled();
  expect(mocked.replace).toHaveBeenCalledWith('/');
});

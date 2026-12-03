import { fireEvent } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

import { advanceTime, renderRoute, resetAppState, screen } from '@/test-utils/router';

jest.setTimeout(20_000);

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.clearAllMocks();
  jest.useRealTimers();
});

test('receipt shares a captured PNG and offers link and text copies', async () => {
  await renderRoute('/orders/receipt/ord_48213', { settle: 3000 });
  await fireEvent.press(await screen.findByRole('button', { name: 'Share receipt image' }));
  await advanceTime(50);
  expect(captureRef).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ format: 'png', result: 'tmpfile' }));
  expect(Sharing.shareAsync).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ mimeType: 'image/png', UTI: 'public.png' }));

  await fireEvent.press(screen.getByLabelText('More share options'));
  await advanceTime(400);
  await fireEvent.press(screen.getByText('Copy text'));
  await advanceTime(400);
  expect(Clipboard.setStringAsync).toHaveBeenLastCalledWith(expect.stringContaining('Courio receipt CR-48213'));
});

test('transaction reference copies and the receipt image shares', async () => {
  await renderRoute('/wallet/transaction/tx_01', { settle: 3000 });
  await fireEvent.press(await screen.findByText('Reference'));
  await advanceTime(50);
  expect(Clipboard.setStringAsync).toHaveBeenLastCalledWith('CRP-9F21-4471');
  await fireEvent.press(screen.getByRole('button', { name: 'Share receipt image' }));
  await advanceTime(50);
  expect(Sharing.shareAsync).toHaveBeenCalledTimes(1);
});

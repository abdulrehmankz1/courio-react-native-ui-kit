import { fireEvent } from '@testing-library/react-native';

import { advanceTime, renderRoute, resetAppState, screen } from '@/test-utils/router';

import { useOrderActivityStore } from '../store';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  useOrderActivityStore.getState().reset();
  jest.useRealTimers();
});

test('orders tab switches segments without reloading', async () => {
  await renderRoute('/orders', { settle: 3000 });
  expect(await screen.findByLabelText('Order CR-48213, In transit')).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: /Completed/ }));
  expect(screen.getByLabelText('Order CR-47988, Delivered')).toBeTruthy();
  expect(screen.queryByLabelText('Order CR-48213, In transit')).toBeNull();
  await fireEvent.press(screen.getByRole('tab', { name: /Cancelled/ }));
  expect(screen.getByLabelText('Order CR-47604, Cancelled')).toBeTruthy();
});

test('cancelling asks for a reason, confirms, then marks the order cancelled', async () => {
  await renderRoute('/cancel/ord_48190', { settle: 3000 });
  await fireEvent.press((await screen.findAllByText('Cancel order')).at(-1)!);
  expect(screen.getByText('Choose a reason so we can improve')).toBeTruthy();
  await fireEvent.press(screen.getByText('Booked by mistake'));
  await advanceTime(1000);
  await fireEvent.press(screen.getAllByText('Cancel order').at(-1)!);
  await advanceTime(400);
  expect(screen.getByText('Cancel CR-48190?')).toBeTruthy();
  await fireEvent.press(screen.getAllByText('Cancel order').at(-1)!);
  await advanceTime(2000);
  expect(useOrderActivityStore.getState().patches.ord_48190).toEqual({ status: 'cancelled', cancelReason: 'Booked by mistake' });
});

test('proof of delivery stays disabled until signed', async () => {
  await renderRoute('/proof/ord_48213', { settle: 3000 });
  const confirm = await screen.findByRole('button', { name: 'Confirm receipt' });
  expect(confirm.props.accessibilityState).toMatchObject({ disabled: true });
  expect(screen.getByLabelText('Undo last stroke').props.accessibilityState).toMatchObject({ disabled: true });
});

test('custom tips are validated before sending', async () => {
  await renderRoute('/tip/ord_48151', { settle: 3000 });
  expect(await screen.findByText('Add $3.00 tip')).toBeTruthy();
  await fireEvent.press(screen.getByText('Custom'));
  await fireEvent.changeText(screen.getByLabelText('Custom amount'), '500');
  expect(screen.getByText(/capped/)).toBeTruthy();
});

test('guest tracking explains unknown numbers', async () => {
  await renderRoute('/track/guest', { settle: 3000 });
  await fireEvent.changeText(await screen.findByLabelText('Tracking number'), 'CR-12345');
  await fireEvent.press(screen.getByText('Track parcel'));
  await advanceTime(1500);
  expect(screen.getByText(/couldn't find CR-12345/)).toBeTruthy();
});

import { useState } from 'react';

import { OTPInput } from '@/components';
import { AddCardScreen, RequestScreen } from '@/features/wallet';
import { act, fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  router: { canGoBack: () => false, push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({}),
}));

beforeEach(() => {
  resetAppState();
  jest.useFakeTimers();
});
afterEach(() => {
  jest.useRealTimers();
});

const settle = async () => {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(50);
  });
};

describe('AddCardScreen', () => {
  test('groups the card number and shows the Luhn error only after blur', async () => {
    await renderWithProviders(<AddCardScreen />);
    const number = screen.getByLabelText('Card number');
    await fireEvent.changeText(number, '4242424242424241');
    expect(number).toHaveDisplayValue('4242 4242 4242 4241');
    expect(screen.queryByText(/Check the card number/)).toBeNull();
    await fireEvent(number, 'blur');
    await settle();
    expect(screen.getByText(/Check the card number/)).toBeOnTheScreen();
    await fireEvent.changeText(number, '4242424242424242');
    await settle();
    expect(screen.queryByText(/Check the card number/)).toBeNull();
  });

  test('groups Amex 4-6-5', async () => {
    await renderWithProviders(<AddCardScreen />);
    const number = screen.getByLabelText('Card number');
    await fireEvent.changeText(number, '378282246310005');
    expect(number).toHaveDisplayValue('3782 822463 10005');
  });

  test('expiry adds the slash and backspace removes it with the month digit', async () => {
    await renderWithProviders(<AddCardScreen />);
    const expiry = screen.getByLabelText('Expiry');
    await fireEvent.changeText(expiry, '12');
    expect(expiry).toHaveDisplayValue('12/');
    await fireEvent.changeText(expiry, '12');
    expect(expiry).toHaveDisplayValue('1');
    await fireEvent.changeText(expiry, '1228');
    expect(expiry).toHaveDisplayValue('12/28');
    await fireEvent.changeText(expiry, '12/2');
    expect(expiry).toHaveDisplayValue('12/2');
    await fireEvent.changeText(expiry, '');
    await fireEvent.changeText(expiry, '4');
    expect(expiry).toHaveDisplayValue('04/');
  });
});

describe('RequestScreen amount', () => {
  test('keeps one separator and two decimals, then formats on blur', async () => {
    await renderWithProviders(<RequestScreen />);
    const amount = screen.getByLabelText('Total cost');
    await fireEvent.changeText(amount, '12.345.6');
    expect(amount).toHaveDisplayValue('12.34');
    await fireEvent.changeText(amount, '0012,5');
    expect(amount).toHaveDisplayValue('12.5');
    await fireEvent(amount, 'blur');
    expect(amount).toHaveDisplayValue('12.50');
  });

  test('flags amounts above the maximum after blur', async () => {
    await renderWithProviders(<RequestScreen />);
    const amount = screen.getByLabelText('Total cost');
    await fireEvent.changeText(amount, '25000');
    expect(screen.queryByText(/The most you can enter/)).toBeNull();
    await fireEvent(amount, 'blur');
    expect(screen.getByText(/The most you can enter/)).toBeOnTheScreen();
  });
});

function OtpHarness({ onComplete }: { onComplete: (code: string) => void }) {
  const [code, setCode] = useState('');
  return <OTPInput value={code} onChange={setCode} onComplete={onComplete} testID="otp" autoFocus={false} />;
}

describe('OTPInput paste', () => {
  test('a pasted SMS fills every box with the code', async () => {
    const onComplete = jest.fn();
    await renderWithProviders(<OtpHarness onComplete={onComplete} />);
    await fireEvent.changeText(screen.getByTestId('otp'), 'Your Courio code is 482913. It expires in 10 min.');
    expect(onComplete).toHaveBeenCalledWith('482913');
    for (const d of ['4', '8', '2', '9', '1', '3']) expect(screen.getByText(d)).toBeOnTheScreen();
  });
});

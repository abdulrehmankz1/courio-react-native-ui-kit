import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';

import { fireEvent, renderWithProviders, resetAppState, screen, waitFor } from '@/test-utils';

import { nextOtp, OTPInput } from '../OTPInput';

afterEach(resetAppState);

describe('nextOtp', () => {
  test('keeps only digits up to the length', async () => {
    expect(nextOtp('', '12a3', 6)).toBe('123');
    expect(nextOtp('12', '12 34 56', 6)).toBe('123456');
  });
  test('takes a full pasted code even when boxes were partly filled', async () => {
    expect(nextOtp('12', '12987654', 6)).toBe('987654');
  });
  test('ignores extra digits typed into a full code', async () => {
    expect(nextOtp('123456', '1234567', 6)).toBe('123456');
  });
  test('backspace removes the last digit', async () => {
    expect(nextOtp('1234', '123', 6)).toBe('123');
  });
});

function Harness({ onComplete }: { onComplete: (code: string) => void }) {
  const [code, setCode] = useState('');
  return <OTPInput value={code} onChange={setCode} onComplete={onComplete} testID="otp" autoFocus={false} />;
}

describe('OTPInput', () => {
  test('auto-advances, completes once and supports paste', async () => {
    const onComplete = jest.fn();
    await renderWithProviders(<Harness onComplete={onComplete} />);
    const input = screen.getByTestId('otp');
    await fireEvent.changeText(input, '12');
    expect(screen.getByText('1')).toBeTruthy();
    expect(screen.getByText('2')).toBeTruthy();
    expect(onComplete).not.toHaveBeenCalled();
    await fireEvent.changeText(input, '12 3456');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('123456');
    expect(screen.getByLabelText('Verification code, 6 of 6 digits entered')).toBeTruthy();
  });

  test('backspace clears the last box', async () => {
    await renderWithProviders(<Harness onComplete={jest.fn()} />);
    const input = screen.getByTestId('otp');
    await fireEvent.changeText(input, '987');
    await fireEvent.changeText(input, '98');
    expect(screen.queryByText('7')).toBeNull();
    expect(screen.getByLabelText('Verification code, 2 of 6 digits entered')).toBeTruthy();
  });

  test('screen readers get a Paste code action that fills a copied code', async () => {
    jest.spyOn(Clipboard, 'getStringAsync').mockResolvedValue('Your Courio code is 482913. It expires in 10 min.');
    const onComplete = jest.fn();
    await renderWithProviders(<Harness onComplete={onComplete} />);
    const input = screen.getByTestId('otp');
    expect(input.props.accessibilityActions).toEqual([{ name: 'paste', label: 'Paste code' }]);
    await fireEvent(input, 'accessibilityAction', { nativeEvent: { actionName: 'paste' } });
    await waitFor(() => expect(onComplete).toHaveBeenCalledWith('482913'));
  });

  test.each(['light', 'dark'] as const)('renders the error state in %s', async (scheme) => {
    await renderWithProviders(<OTPInput value="12" onChange={jest.fn()} error autoFocus={false} />, { scheme, preset: 'ocean' });
    expect(screen.getByText('1')).toBeTruthy();
  });
});

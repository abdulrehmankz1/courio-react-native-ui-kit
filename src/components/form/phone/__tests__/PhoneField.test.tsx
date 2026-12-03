import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Pressable, Text } from 'react-native';
import { z } from 'zod';

import { phoneSchema, type PhoneDetails } from '@/services';
import { act, fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

import { PhoneField } from '../PhoneField';

const schema = z.object({ phone: phoneSchema });
type Values = z.infer<typeof schema>;

function Harness({ onSubmit, onPhoneChange, initial = '' }: { onSubmit: (v: Values) => void; onPhoneChange?: (d: PhoneDetails) => void; initial?: string }) {
  const { control, handleSubmit } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { phone: initial } });
  return (
    <>
      <PhoneField control={control} name="phone" label="Mobile number" defaultCountry="AE" testID="phone" onPhoneChange={onPhoneChange} />
      <Pressable accessibilityRole="button" onPress={() => handleSubmit(onSubmit)()}>
        <Text>Submit</Text>
      </Pressable>
    </>
  );
}

const INVALID = 'Enter a valid phone number for the selected country';

beforeEach(resetAppState);

describe('PhoneField', () => {
  test('renders the country button, example placeholder and phone keyboard', async () => {
    await renderWithProviders(<Harness onSubmit={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Country code, United Arab Emirates +971' })).toBeOnTheScreen();
    const input = screen.getByTestId('phone');
    expect(input.props.placeholder).toBe('50 123 4567');
    expect(input.props.keyboardType).toBe('phone-pad');
    expect(input.props.autoComplete).toBe('tel');
  });

  test('formats as you type and submits E.164', async () => {
    const onSubmit = jest.fn();
    const onPhoneChange = jest.fn();
    await renderWithProviders(<Harness onSubmit={onSubmit} onPhoneChange={onPhoneChange} />);
    const input = screen.getByTestId('phone');
    await fireEvent.changeText(input, '501234567');
    expect(screen.getByDisplayValue('50 123 4567')).toBeOnTheScreen();
    expect(onPhoneChange).toHaveBeenLastCalledWith(expect.objectContaining({ e164: '+971501234567', national: '050 123 4567', valid: true }));
    await fireEvent.changeText(input, '50 123 45678');
    expect(screen.getByDisplayValue('50 123 4567')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Submit' }));
    await act(async () => {});
    expect(onSubmit.mock.calls[0][0]).toEqual({ phone: '+971501234567' });
  });

  test('shows the invalid error after blur, not on the first keystroke', async () => {
    await renderWithProviders(<Harness onSubmit={jest.fn()} />);
    const input = screen.getByTestId('phone');
    await fireEvent.changeText(input, '5');
    expect(screen.queryByText(INVALID)).toBeNull();
    await fireEvent(input, 'blur');
    expect(screen.getByText(INVALID)).toBeOnTheScreen();
    await fireEvent.changeText(input, '501234567');
    expect(screen.queryByText(INVALID)).toBeNull();
  });

  test('pasting an international number switches the country', async () => {
    await renderWithProviders(<Harness onSubmit={jest.fn()} />);
    await fireEvent.changeText(screen.getByTestId('phone'), '+1-415-555-2671');
    expect(screen.getByRole('button', { name: 'Country code, United States +1' })).toBeOnTheScreen();
    expect(screen.getByDisplayValue('415 555 2671')).toBeOnTheScreen();
  });

  test('switches country through the searchable picker', async () => {
    const onPhoneChange = jest.fn();
    await renderWithProviders(<Harness onSubmit={jest.fn()} onPhoneChange={onPhoneChange} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Country code, United Arab Emirates +971' }));
    await fireEvent.changeText(screen.getByLabelText('Search countries'), 'united king');
    await fireEvent.press(screen.getByRole('button', { name: 'United Kingdom +44' }));
    expect(screen.getByRole('button', { name: 'Country code, United Kingdom +44' })).toBeOnTheScreen();
    expect(screen.getByTestId('phone').props.placeholder).toBe('7400 123456');
    await fireEvent.changeText(screen.getByTestId('phone'), '07911123456');
    expect(screen.getByDisplayValue('07911 123456')).toBeOnTheScreen();
    expect(onPhoneChange).toHaveBeenLastCalledWith(expect.objectContaining({ country: 'GB', e164: '+447911123456', valid: true }));
  });

  test('restores a stored value', async () => {
    await renderWithProviders(<Harness onSubmit={jest.fn()} initial="+14155552671" />);
    expect(screen.getByRole('button', { name: 'Country code, United States +1' })).toBeOnTheScreen();
    expect(screen.getByDisplayValue('415 555 2671')).toBeOnTheScreen();
  });
});

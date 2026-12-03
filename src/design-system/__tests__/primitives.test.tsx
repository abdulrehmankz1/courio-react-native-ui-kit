import { useState } from 'react';

import { AnimatedNumber, applyKey, Button, Checkbox, formatNumberWorklet, Input, Radio, SegmentedControl, Stepper, Switch } from '@/design-system';
import { act, fireEvent, renderWithProviders, resetAppState, screen, userEvent } from '@/test-utils';

beforeEach(() => resetAppState());

describe('Button', () => {
  it('fires onPress with its accessible name', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Confirm pickup" onPress={onPress} />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Confirm pickup' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire while disabled', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Pay now" onPress={onPress} disabled />);
    const button = screen.getByRole('button', { name: 'Pay now' });
    expect(button).toBeDisabled();
    await userEvent.setup().press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('is busy and inert while loading, and swaps the label for a spinner', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Pay now" onPress={onPress} loading />);
    const button = screen.getByRole('button', { name: 'Pay now' });
    expect(button).toBeBusy();
    expect(button).toBeDisabled();
    expect(screen.queryByText('Pay now')).not.toBeOnTheScreen();
    await userEvent.setup().press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Input', () => {
  it('shows the error message and exposes it as the hint', async () => {
    await renderWithProviders(<Input label="Email" error="Enter a valid email" />);
    expect(screen.getByText('Enter a valid email')).toBeOnTheScreen();
    expect(screen.getByLabelText('Email')).toHaveProp('accessibilityHint', 'Enter a valid email');
  });

  it('shows helper text when there is no error', async () => {
    await renderWithProviders(<Input label="Phone" helper="We text a code" />);
    expect(screen.getByText('We text a code')).toBeOnTheScreen();
  });

  it('toggles secure entry from the eye button', async () => {
    await renderWithProviders(<Input label="Password" secure />);
    const field = screen.getByLabelText('Password');
    expect(field).toHaveProp('secureTextEntry', true);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password')).toHaveProp('secureTextEntry', false);
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeOnTheScreen();
  });

  it('is not editable when disabled and forwards typing otherwise', async () => {
    const onChangeText = jest.fn();
    const { rerender } = await renderWithProviders(<Input label="Name" disabled onChangeText={onChangeText} />);
    expect(screen.getByLabelText('Name')).toHaveProp('editable', false);
    await rerender(<Input label="Name" onChangeText={onChangeText} />);
    await userEvent.setup().type(screen.getByLabelText('Name'), 'Leila');
    expect(onChangeText).toHaveBeenLastCalledWith('Leila');
  });
});

function ControlledCheckbox({ disabled }: { disabled?: boolean }) {
  const [checked, setChecked] = useState(false);
  return <Checkbox checked={checked} onChange={setChecked} label="Fragile parcel" disabled={disabled} />;
}

function ControlledSwitch() {
  const [value, setValue] = useState(true);
  return <Switch value={value} onValueChange={setValue} label="Order updates" />;
}

function ControlledSegments({ onChange }: { onChange: (v: string) => void }) {
  const [value, setValue] = useState<'active' | 'done'>('active');
  return (
    <SegmentedControl
      accessibilityLabel="Order filter"
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange(v);
      }}
      options={[
        { value: 'active', label: 'Active', count: 3 },
        { value: 'done', label: 'Completed' },
      ]}
    />
  );
}

describe('selection controls', () => {
  it('Checkbox toggles its checked state', async () => {
    await renderWithProviders(<ControlledCheckbox />);
    const box = screen.getByRole('checkbox', { name: 'Fragile parcel' });
    expect(box).not.toBeChecked();
    await userEvent.setup().press(box);
    expect(screen.getByRole('checkbox', { name: 'Fragile parcel' })).toBeChecked();
  });

  it('Checkbox ignores presses while disabled', async () => {
    await renderWithProviders(<ControlledCheckbox disabled />);
    const box = screen.getByRole('checkbox', { name: 'Fragile parcel' });
    await userEvent.setup().press(box);
    expect(box).not.toBeChecked();
    expect(box).toBeDisabled();
  });

  it('Switch toggles and reports its state', async () => {
    await renderWithProviders(<ControlledSwitch />);
    expect(screen.getByRole('switch', { name: 'Order updates' })).toBeChecked();
    await userEvent.setup().press(screen.getByRole('switch', { name: 'Order updates' }));
    expect(screen.getByRole('switch', { name: 'Order updates' })).not.toBeChecked();
  });

  it('SegmentedControl selects a tab and announces counts', async () => {
    const onChange = jest.fn();
    await renderWithProviders(<ControlledSegments onChange={onChange} />);
    expect(screen.getByRole('tab', { name: 'Active, 3' })).toBeSelected();
    await userEvent.setup().press(screen.getByRole('tab', { name: 'Completed' }));
    expect(onChange).toHaveBeenCalledWith('done');
    expect(screen.getByRole('tab', { name: 'Completed' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Active, 3' })).not.toBeSelected();
  });

  it('Radio exposes selection', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Radio selected label="Bike" description="Up to 8 kg" onPress={onPress} />);
    const radio = screen.getByRole('radio', { name: 'Bike' });
    expect(radio).toBeSelected();
    await userEvent.setup().press(radio);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('Stepper', () => {
  it('announces the current step and label', async () => {
    await renderWithProviders(<Stepper steps={['Route', 'Package', 'Vehicle', 'Review']} current={1} showLabels />);
    expect(screen.getByRole('progressbar', { name: 'Step 2 of 4, Package' })).toBeOnTheScreen();
    expect(screen.getByText('Step 2 of 4')).toBeOnTheScreen();
  });
});

describe('AnimatedNumber', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it.each(['full', 'reduced'] as const)('ends on the exact formatted value (motion: %s)', async (motion) => {
    await renderWithProviders(<AnimatedNumber value={1280.5} decimals={2} prefix="$" />, { motion });
    const animatedText = () => screen.getByLabelText('$1,280.50').props.jestAnimatedProps.value.text;
    if (motion === 'full') {
      await act(async () => {
        await jest.advanceTimersByTimeAsync(300);
      });
      expect(animatedText()).not.toBe('$1,280.50');
    }
    await act(async () => {
      await jest.advanceTimersByTimeAsync(1200);
    });
    expect(animatedText()).toBe('$1,280.50');
  });

  it('formats like the worklet formatter', () => {
    expect(formatNumberWorklet(1234567.891, { decimals: 2, prefix: '$' })).toBe('$1,234,567.89');
    expect(formatNumberWorklet(-42, { suffix: ' kg' })).toBe('-42 kg');
    expect(formatNumberWorklet(999)).toBe('999');
  });
});

describe('KeypadNumber applyKey', () => {
  it('builds amounts with decimal and length limits', () => {
    expect(applyKey('', '5')).toBe('5');
    expect(applyKey('0', '7')).toBe('7');
    expect(applyKey('', '.')).toBe('0.');
    expect(applyKey('12.3', '.')).toBe('12.3');
    expect(applyKey('12.34', '5')).toBe('12.34');
    expect(applyKey('12.3', 'back')).toBe('12.');
    expect(applyKey('1234', '5', { maxLength: 4 })).toBe('1234');
  });
});

describe('events reach the field under test', () => {
  it('fireEvent.changeText updates a controlled Input', async () => {
    function Controlled() {
      const [v, setV] = useState('');
      return <Input label="Coupon" value={v} onChangeText={setV} />;
    }
    await renderWithProviders(<Controlled />);
    await fireEvent.changeText(screen.getByLabelText('Coupon'), 'MOVE25');
    expect(screen.getByLabelText('Coupon')).toHaveDisplayValue('MOVE25');
  });
});

import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MapPin, Search } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';

import { PasswordField, PhoneField, SelectField, TextField } from '@/components';
import { applyKey, AnimatedNumber, Button, Input, KeypadNumber, useTheme } from '@/design-system';
import { useShake } from '@/motion';
import { phoneSchema } from '@/services';
import { useMoney } from '@/store';
import Animated from 'react-native-reanimated';

import type { ShowcaseSection } from '../types';

function InputStates() {
  const { spacing } = useTheme();
  const [value, setValue] = useState('');
  return (
    <View style={{ gap: spacing.md }}>
      <Input label="Search" leftIcon={Search} placeholder="Find a parcel" value={value} onChangeText={setValue} />
      <Input label="Email" leftIcon={Mail} defaultValue="leila@courio" error="Add a domain, like .app" />
      <Input label="Password" secure defaultValue="courier2026" helper="At least 8 characters" />
      <Input label="Note for courier" multiline placeholder="Gate code, floor, who to ask for" />
      <Input label="Disabled" defaultValue="Locked" disabled />
    </View>
  );
}

const schema = z.object({ email: z.string().pipe(z.email('Enter a valid email')), password: z.string().min(8, 'Use at least 8 characters'), phone: phoneSchema, city: z.string().min(1, 'Choose a city') });
type FormValues = z.infer<typeof schema>;

function Fields() {
  const { spacing } = useTheme();
  const { control, handleSubmit } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '', phone: '', city: '' }, mode: 'onTouched' });
  const { animatedStyle, shake } = useShake();
  return (
    <Animated.View style={[{ gap: spacing.md }, animatedStyle]}>
      <TextField control={control} name="email" label="Email" leftIcon={Mail} autoCapitalize="none" keyboardType="email-address" />
      <PasswordField control={control} name="password" label="Password" showStrength />
      <PhoneField control={control} name="phone" label="Phone" />
      <SelectField control={control} name="city" label="City" leftIcon={MapPin} sheetTitle="Choose a city" options={[{ value: 'nyc', label: 'New York' }, { value: 'ldn', label: 'London', description: 'United Kingdom' }, { value: 'dxb', label: 'Dubai' }, { value: 'tyo', label: 'Tokyo' }]} />
      <Button label="Validate" onPress={handleSubmit(() => undefined, shake)} />
    </Animated.View>
  );
}

function Keypad() {
  const { spacing } = useTheme();
  const [amount, setAmount] = useState('25');
  const money = useMoney();
  return (
    <View style={{ gap: spacing.md }}>
      <AnimatedNumber value={Number(amount) || 0} prefix={money.symbol} variant="display" decimals={0} duration={250} />
      <KeypadNumber decimal onKey={(k) => setAmount((c) => applyKey(c, k, { maxLength: 6 }))} />
    </View>
  );
}

export const inputs: ShowcaseSection = {
  id: 'inputs',
  title: 'Inputs',
  subtitle: 'Focus ring, icon tint and error shake included.',
  entries: [
    { id: 'input', title: 'Input', note: 'Icon, helper, error, secure, multiline, disabled', Demo: InputStates },
    { id: 'fields', title: 'TextField, PasswordField, SelectField', note: 'react-hook-form with zod. Tap Validate with empty fields.', Demo: Fields },
    { id: 'keypad', title: 'Number keypad', note: 'KeypadNumber with decimal key', Demo: Keypad },
  ],
};

import { ChevronDown } from 'lucide-react-native';
import { useRef, useState, type ComponentRef, type Ref } from 'react';
import { TextInput, View } from 'react-native';

import { IconLabel, Input, PressableScale, Text, useLtrRun, useTheme, type InputProps } from '@/design-system';
import {
  defaultCountry as deviceCountry,
  editPhoneInput,
  findPhoneCountry,
  parsePhoneInput,
  phoneExample,
  phoneFromValue,
  phoneMaxLength,
  type PhoneCountryCode,
  type PhoneDetails,
  type PhoneInputState,
} from '@/services';

import { CountryPicker } from './CountryPicker';

type TextInputRef = ComponentRef<typeof TextInput>;

export type PhoneInputProps = Omit<InputProps, 'value' | 'onChangeText' | 'left' | 'leftIcon' | 'keyboardType' | 'inputMode' | 'maxLength' | 'secure' | 'multiline' | 'counter' | 'ref'> & {
  // E.164 value (`+971501234567`); '' when empty.
  value: string | null | undefined;
  onChange: (e164: string) => void;
  // Full parse result on every change: national, international, validity.
  onPhoneChange?: (details: PhoneDetails) => void;
  // Country used when the value is empty; defaults to the device region.
  defaultCountry?: PhoneCountryCode;
  onCountryChange?: (country: PhoneCountryCode) => void;
  pickerTitle?: string;
  ref?: Ref<TextInputRef>;
};

const details = ({ e164, national, international, country, valid, possible }: PhoneInputState): PhoneDetails => ({ e164, national, international, country, valid, possible });

export function PhoneInput({ value, onChange, onPhoneChange, defaultCountry, onCountryChange, pickerTitle, ref, disabled, placeholder, ...input }: PhoneInputProps) {
  const { spacing, colors, radius, layout } = useTheme();
  const ltr = useLtrRun();
  const [state, setState] = useState(() => phoneFromValue(value, defaultCountry ?? deviceCountry()));
  const [synced, setSynced] = useState(value ?? '');
  const [picking, setPicking] = useState(false);
  const inner = useRef<TextInputRef | null>(null);

  if ((value ?? '') !== synced) {
    setSynced(value ?? '');
    if ((value ?? '') !== state.e164) setState(phoneFromValue(value, state.country));
  }

  const commit = (next: PhoneInputState) => {
    setState(next);
    setSynced(next.e164);
    if (next.country !== state.country) onCountryChange?.(next.country);
    if (next.e164 !== state.e164) onChange(next.e164);
    onPhoneChange?.(details(next));
  };

  const setRef = (node: TextInputRef | null) => {
    inner.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const country = findPhoneCountry(state.country);
  return (
    <>
      <Input
        {...input}
        ref={setRef}
        disabled={disabled}
        value={state.text}
        onChangeText={(text) => commit(editPhoneInput(state.text, text, state.country))}
        placeholder={placeholder ?? phoneExample(state.country)}
        keyboardType="phone-pad"
        inputMode="tel"
        autoComplete="tel"
        textContentType="telephoneNumber"
        autoCorrect={false}
        maxLength={phoneMaxLength(state.country)}
        left={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginStart: -spacing.sm }}>
            <PressableScale
              onPress={() => setPicking(true)}
              disabled={disabled}
              scaleTo={0.96}
              haptic="selection"
              radius={radius.pill}
              accessibilityRole="button"
              accessibilityLabel={`Country code, ${country.name} ${country.dialCode}`}
              accessibilityHint="Opens the country list"
              contentStyle={{ flexDirection: 'row', alignItems: 'center', minHeight: layout.minTouch, paddingHorizontal: spacing.sm, borderRadius: radius.pill }}
            >
              <IconLabel
                leading={
                  <Text variant="body" accessible={false}>
                    {country.flag}
                  </Text>
                }
                label={ltr(country.dialCode)}
                trailingIcon={ChevronDown}
                variant="body"
                weight="medium"
                iconColor="textMuted"
                gap="xs"
                tabular
              />
            </PressableScale>
            <View style={{ width: layout.focusRingWidth, alignSelf: 'stretch', marginVertical: spacing.md, backgroundColor: colors.line }} />
          </View>
        }
      />
      <CountryPicker
        visible={picking}
        title={pickerTitle}
        value={state.country}
        onClose={() => setPicking(false)}
        onSelect={(code) => {
          setPicking(false);
          commit(parsePhoneInput(state.text.startsWith('+') ? '' : state.digits, code));
          inner.current?.focus();
        }}
      />
    </>
  );
}

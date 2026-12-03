import { ChevronDown, Globe } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Controller, type FieldValues } from 'react-hook-form';

import { ErrorText } from '@/accessibility';
import { IconLabel, PressableScale, Text, useTheme } from '@/design-system';
import { countryName, flagEmoji, isPhoneCountry } from '@/services';

import { CountryPicker } from './phone/CountryPicker';
import type { FieldProps } from './TextField';

export type CountryFieldProps<T extends FieldValues> = FieldProps<T> & { label?: string; onPicked?: (code: string) => void };

// Country chooser for forms; the value is an ISO 3166 alpha-2 code.
export function CountryField<T extends FieldValues>({ control, name, label = 'Country', onPicked }: CountryFieldProps<T>) {
  const { colors, spacing, radius, layout } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState: { error } }) => {
        const code = typeof value === 'string' && isPhoneCountry(value) ? value : undefined;
        const shown = code ? `${flagEmoji(code)}  ${countryName(code)}` : 'Choose a country';
        return (
          <View style={{ gap: spacing.xs + 2 }}>
            <Text variant="subhead" weight="semibold">
              {label}
            </Text>
            <PressableScale
              onPress={() => setOpen(true)}
              scaleTo={0.99}
              haptic="selection"
              accessibilityLabel={`${label}: ${code ? countryName(code) : 'not selected'}`}
              contentStyle={{
                minHeight: layout.inputHeight,
                borderRadius: radius.pill,
                borderWidth: layout.focusRingWidth,
                borderColor: error ? colors.danger : colors.line,
                backgroundColor: colors.sunken,
                paddingHorizontal: spacing.lg,
                justifyContent: 'center',
              }}
            >
              <IconLabel label={shown} icon={code ? undefined : Globe} trailingIcon={ChevronDown} variant="body" weight="medium" color={code ? 'text' : 'textSubtle'} iconColor="textMuted" gap="md" numberOfLines={1} fill />
            </PressableScale>
            {error?.message ? (
              <ErrorText style={{ paddingHorizontal: spacing.xs }}>{error.message}</ErrorText>
            ) : null}
            <CountryPicker
              visible={open}
              title={label}
              value={code}
              onClose={() => setOpen(false)}
              onSelect={(next) => {
                onChange(next);
                onPicked?.(next);
                setOpen(false);
              }}
            />
          </View>
        );
      }}
    />
  );
}

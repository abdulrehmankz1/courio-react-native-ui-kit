import type { LucideIcon } from 'lucide-react-native';
import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Controller, type FieldValues } from 'react-hook-form';

import { ErrorText } from '@/accessibility';
import { BottomSheet, IconLabel, PressableScale, Radio, Text, useTheme } from '@/design-system';

import type { FieldProps } from './TextField';

export type SelectOption = { value: string; label: string; description?: string };

export type SelectFieldProps<T extends FieldValues> = FieldProps<T> & {
  label?: string;
  placeholder?: string;
  options: readonly SelectOption[];
  sheetTitle?: string;
  leftIcon?: LucideIcon;
};

export function SelectField<T extends FieldValues>({ control, name, label, placeholder = 'Select', options, sheetTitle, leftIcon }: SelectFieldProps<T>) {
  const { colors, spacing, radius, layout } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState: { error } }) => {
        const selected = options.find((o) => o.value === value);
        return (
          <View style={{ gap: spacing.xs + 2 }}>
            {label ? (
              <Text variant="subhead" weight="semibold">
                {label}
              </Text>
            ) : null}
            <PressableScale
              onPress={() => setOpen(true)}
              scaleTo={0.99}
              haptic="selection"
              accessibilityLabel={`${label ?? placeholder}: ${selected?.label ?? 'not selected'}`}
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
              <IconLabel
                label={selected?.label ?? placeholder}
                icon={leftIcon}
                trailingIcon={ChevronDown}
                variant="body"
                weight="medium"
                color={selected ? 'text' : 'textSubtle'}
                iconColor="textMuted"
                gap="md"
                numberOfLines={1}
                fill
              />
            </PressableScale>
            {error?.message ? (
              <ErrorText style={{ paddingHorizontal: spacing.xs }}>{error.message}</ErrorText>
            ) : null}
            <BottomSheet visible={open} onClose={() => setOpen(false)} title={sheetTitle ?? label} snapPoints={[Math.min(140 + options.length * 60, 560)]}>
              <ScrollView showsVerticalScrollIndicator={false}>
                {options.map((o) => (
                  <Radio
                    key={o.value}
                    selected={o.value === value}
                    label={o.label}
                    description={o.description}
                    onPress={() => {
                      onChange(o.value);
                      setOpen(false);
                    }}
                  />
                ))}
              </ScrollView>
            </BottomSheet>
          </View>
        );
      }}
    />
  );
}

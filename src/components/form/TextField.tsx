import { useRef } from 'react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { View } from 'react-native';

import { Input, layout, Skeleton, SkeletonLine, spacing, type InputProps } from '@/design-system';

export type FieldProps<T extends FieldValues> = { control: Control<T>; name: FieldPath<T> };

export type TextFieldProps<T extends FieldValues> = FieldProps<T> &
  Omit<InputProps, 'value' | 'onChangeText' | 'error' | 'ref'> & {
    // Input mask applied on every change, e.g. `formatExpiry`.
    format?: (next: string, prev: string) => string;
    // Rewrites the value when the field loses focus, e.g. trimming or currency precision.
    formatOnBlur?: (value: string) => string;
  };

export function TextField<T extends FieldValues>({ control, name, onBlur: onBlurProp, format, formatOnBlur, ...input }: TextFieldProps<T>) {
  // Last text sent to the form: fast typing can fire changes before the re-render delivers the new value.
  const last = useRef<string | null>(null);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur, ref }, fieldState: { error }, formState: { submitCount } }) => {
        const text = value == null ? '' : String(value);
        return (
          <Input
            {...input}
            ref={ref}
            value={text}
            onChangeText={(next) => {
              const out = format ? format(next, last.current ?? text) : next;
              last.current = out;
              onChange(out);
            }}
            onBlur={(e) => {
              last.current = null;
              if (formatOnBlur) {
                const formatted = formatOnBlur(text);
                if (formatted !== text) onChange(formatted);
              }
              onBlur();
              onBlurProp?.(e);
            }}
            error={error?.message}
            shakeKey={input.shakeKey ?? submitCount}
          />
        );
      }}
    />
  );
}

// Loading twin of a labelled Input: label line, the same gap, then a pill of the input height.
export function TextFieldSkeleton({ label = true, multiline = false }: { label?: boolean; multiline?: boolean }) {
  return (
    <View style={{ gap: spacing.xs + 2 }}>
      {label ? <SkeletonLine variant="subhead" width="35%" /> : null}
      <Skeleton height={multiline ? 112 : layout.inputHeight} radius={multiline ? 'md' : 'pill'} />
    </View>
  );
}

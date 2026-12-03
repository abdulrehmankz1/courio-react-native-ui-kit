import { useCallback, useState, type ComponentRef } from 'react';
import type { TextInput, TextInputProps } from 'react-native';
import type { FieldPath, FieldValues, UseFormSetFocus } from 'react-hook-form';

export type ChainProps = Required<Pick<TextInputProps, 'returnKeyType' | 'submitBehavior'>> & { onSubmitEditing: () => void };

// Return-key props for one field: "next" focuses the following field, the last one submits.
export function chainProps<K extends string>(order: readonly K[], focus: (key: K) => void, onDone?: () => void, lastKey: TextInputProps['returnKeyType'] = 'done') {
  return (key: K): ChainProps => {
    const next = order[order.indexOf(key) + 1];
    if (next !== undefined) return { returnKeyType: 'next', submitBehavior: 'submit', onSubmitEditing: () => focus(next) };
    return { returnKeyType: lastKey, submitBehavior: 'blurAndSubmit', onSubmitEditing: () => onDone?.() };
  };
}

// react-hook-form focus chain built on `setFocus`.
export function useFieldChain<T extends FieldValues>(setFocus: UseFormSetFocus<T>, order: readonly FieldPath<T>[], onDone?: () => void, lastKey?: TextInputProps['returnKeyType']) {
  return chainProps(order, (name) => setFocus(name), onDone, lastKey);
}

type InputRef = ComponentRef<typeof TextInput>;

// Focus chain for uncontrolled-by-form inputs: `ref(key)` registers, `chain(key)` returns return-key props.
export function useFocusChain<K extends string>(order: readonly K[], onDone?: () => void, lastKey?: TextInputProps['returnKeyType']) {
  const [inputs] = useState(() => new Map<K, InputRef>());
  const ref = useCallback(
    (key: K) => (el: InputRef | null) => {
      if (el) inputs.set(key, el);
      else inputs.delete(key);
    },
    [inputs],
  );
  const focus = useCallback((key: K) => inputs.get(key)?.focus(), [inputs]);
  const chain = chainProps(order, focus, onDone, lastKey);
  return { ref, chain };
}

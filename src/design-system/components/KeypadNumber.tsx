import { Delete } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '../theme';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type KeypadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back';

export type KeypadNumberProps = {
  onKey: (key: KeypadKey) => void;
  decimal?: boolean;
  leftSlot?: ReactNode;
  disabled?: boolean;
};

const rows: KeypadKey[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export function applyKey(current: string, key: KeypadKey, { maxLength = 9, decimals = 2 } = {}) {
  if (key === 'back') return current.slice(0, -1);
  if (key === '.') return current.includes('.') ? current : `${current || '0'}.`;
  const [, frac] = current.split('.');
  if (frac !== undefined && frac.length >= decimals) return current;
  if (current.replace('.', '').length >= maxLength) return current;
  return current === '0' ? key : current + key;
}

const keyStyle = { height: 60, alignItems: 'center', justifyContent: 'center' } as const;

function KeypadButton({ k, onKey, disabled }: { k: KeypadKey; onKey: (key: KeypadKey) => void; disabled?: boolean }) {
  const { radius } = useTheme();
  return (
    <PressableScale
      style={{ flex: 1 }}
      contentStyle={[keyStyle, { borderRadius: radius.lg }]}
      haptic="selection"
      scaleTo={0.9}
      disabled={disabled}
      accessibilityLabel={k === 'back' ? 'Delete' : k === '.' ? 'Decimal point' : k}
      accessibilityHint={k === 'back' ? 'Removes the last digit' : undefined}
      onPress={() => onKey(k)}
    >
      {k === 'back' ? (
        <Icon icon={Delete} size="lg" color="text" />
      ) : (
        <Text variant="title1" weight="semibold" tabular>
          {k}
        </Text>
      )}
    </PressableScale>
  );
}

export function KeypadNumber({ onKey, decimal = false, leftSlot, disabled }: KeypadNumberProps) {
  const { spacing } = useTheme();
  return (
    // Phone keypads keep the 1-2-3 order in right-to-left languages.
    <View style={{ gap: spacing.sm, direction: 'ltr' }}>
      {rows.map((r) => (
        <View key={r.join('')} style={{ flexDirection: 'row', gap: spacing.sm }}>
          {r.map((k) => (
            <KeypadButton key={k} k={k} onKey={onKey} disabled={disabled} />
          ))}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {decimal ? <KeypadButton k="." onKey={onKey} disabled={disabled} /> : <View style={[keyStyle, { flex: 1 }]}>{leftSlot}</View>}
        <KeypadButton k="0" onKey={onKey} disabled={disabled} />
        <KeypadButton k="back" onKey={onKey} disabled={disabled} />
      </View>
    </View>
  );
}

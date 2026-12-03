import { View } from 'react-native';

import { Text, useTheme } from '@/design-system';

export const barcodeBars = (code: string) =>
  Array.from(`${code}${code.split('').reverse().join('')}`).flatMap((ch, i) => {
    const n = ch.charCodeAt(0) + i;
    return [1 + (n % 3), 1 + ((n >> 2) % 2)];
  });

// A deterministic barcode drawn from the order code, for scanning at Courio lockers and hubs.
export function Barcode({ code, caption = 'Show at any Courio hub' }: { code: string; caption?: string }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: spacing.xs }} accessible accessibilityRole="image" accessibilityLabel={`Barcode for ${code}`}>
      <View style={{ flexDirection: 'row', height: 48, alignItems: 'stretch' }}>
        {barcodeBars(code).map((w, i) => (
          <View key={i} style={{ width: w * 1.6, backgroundColor: i % 2 === 0 ? colors.text : 'transparent' }} />
        ))}
      </View>
      <Text variant="caption" color="textMuted" tabular>
        {caption ? `${code} · ${caption}` : code}
      </Text>
    </View>
  );
}

import { LinearGradient } from 'expo-linear-gradient';
import { Check, Hash } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { RangeSlider } from '@/components';
import { Icon, Input, PressableScale, readableOn, Text, useTheme } from '@/design-system';

import { BRAND_SWATCHES, hexError, hueOf, hueStops, normalizeHex, withHue } from '../model';

const SWATCH = 36;
const HUE_STOPS = hueStops();

export type BrandColorPickerProps = { value: string; onChange: (hex: string) => void };

function Swatch({ label, hex, selected, onPress }: { label: string; hex: string; selected: boolean; onPress: () => void }) {
  const { colors, layout } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      haptic="selection"
      radius={layout.minTouch / 2}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${label}, ${hex}`}
      contentStyle={{ width: layout.minTouch, height: layout.minTouch, alignItems: 'center', justifyContent: 'center' }}
    >
      <View style={{ width: SWATCH, height: SWATCH, borderRadius: SWATCH / 2, backgroundColor: hex, borderWidth: selected ? 3 : 1, borderColor: selected ? colors.primaryStrong : colors.line, alignItems: 'center', justifyContent: 'center' }}>
        {selected ? <Icon icon={Check} size="sm" tint={readableOn(hex)} strokeWidth={3} /> : null}
      </View>
    </PressableScale>
  );
}

// Hex field, swatches and a hue slider that all edit one brand colour.
export function BrandColorPicker({ value, onChange }: BrandColorPickerProps) {
  const { spacing, radius } = useTheme();
  const [text, setText] = useState(value);
  const [hue, setHue] = useState(() => hueOf(value));
  const [seen, setSeen] = useState(value);

  // A new colour from outside (swatch, reset) re-syncs the field and slider; typing a valid prefix does not.
  if (seen !== value) {
    setSeen(value);
    if (normalizeHex(text) !== value) setText(value);
    if (withHue(value, hue) !== value) setHue(hueOf(value));
  }

  const error = text.trim() ? hexError(text) : 'Enter a hex colour.';

  const apply = (hex: string | null) => {
    if (hex && hex !== value) {
      setSeen(hex);
      setHue(hueOf(hex));
      onChange(hex);
    }
  };

  // A 3-digit colour is also the start of a 6-digit one, so it applies on blur or submit, not mid-typing.
  const onText = (next: string) => {
    setText(next);
    if (/^#?[0-9a-f]{6}$/i.test(next.trim())) apply(normalizeHex(next));
  };

  const onHue = (next: number) => {
    const hex = withHue(value, next);
    setHue(next);
    setSeen(hex);
    setText(hex);
    onChange(hex);
  };

  return (
    <View style={{ gap: spacing.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 52, height: 52, borderRadius: radius.md, backgroundColor: value }} />
        <View style={{ flex: 1 }}>
          <Input
            label="Brand colour"
            leftIcon={Hash}
            value={text}
            onChangeText={onText}
            onBlur={() => apply(normalizeHex(text))}
            onSubmitEditing={() => apply(normalizeHex(text))}
            error={error}
            helper="Hex, for example #FF6A1A"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={7}
            accessibilityHint="Type a 3 or 6 digit hex colour"
          />
        </View>
      </View>
      <View accessibilityRole="radiogroup" accessibilityLabel="Suggested brand colours" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {BRAND_SWATCHES.map((s) => (
          <Swatch key={s.hex} label={s.label} hex={s.hex} selected={s.hex === value} onPress={() => onChange(s.hex)} />
        ))}
      </View>
      <View style={{ gap: spacing.xs }}>
        <Text variant="subhead" weight="semibold">
          Hue
        </Text>
        <LinearGradient colors={HUE_STOPS} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ height: 8, borderRadius: radius.pill, marginHorizontal: spacing.md + spacing.xxs }} />
        <RangeSlider value={hue} onChange={onHue} min={0} max={359} step={1} label="Brand hue" format={(v) => `${Math.round(v)} degrees`} />
      </View>
    </View>
  );
}

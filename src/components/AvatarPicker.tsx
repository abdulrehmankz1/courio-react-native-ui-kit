import { Camera, Check } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { HScroll, Icon, IconLabel, PressableScale, Skeleton, useTheme } from '@/design-system';
import { avatars } from '@/illustrations';
import { useSpringValue } from '@/motion';

const ROW_SIZE = 64;
const COLUMNS = 4;

function Choice({ index, selected, onPress, size }: { index: number; selected: boolean; onPress: () => void; size: number }) {
  const { colors, illustration } = useTheme();
  const Art = avatars[index];
  const t = useSpringValue(selected ? 1 : 0, 'bouncy');
  const ring = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scale: 0.85 + t.value * 0.15 }] }));
  const badge = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scale: t.value }] }));
  const outer = size + 12;
  return (
    <PressableScale radius={outer / 2} onPress={onPress} haptic="selection" accessibilityRole="radio" accessibilityState={{ selected }} accessibilityLabel={`Avatar ${index + 1}`}>
      <View style={{ width: outer, height: outer, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[{ position: 'absolute', width: outer, height: outer, borderRadius: outer / 2, borderWidth: 2.5, borderColor: colors.primaryStrong }, ring]} />
        <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}>
          <Art size={size} palette={illustration} />
        </View>
        <Animated.View style={[{ position: 'absolute', end: 0, bottom: 2, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primaryFill, alignItems: 'center', justifyContent: 'center' }, badge]}>
          <Icon icon={Check} size={13} color="onPrimary" strokeWidth={3.5} />
        </Animated.View>
      </View>
    </PressableScale>
  );
}

export type AvatarPickerProps = {
  value: number | null;
  onChange: (index: number) => void;
  // 'grid' wraps to `width`; 'row' scrolls horizontally.
  layout?: 'row' | 'grid';
  width?: number;
  onUploadPhoto?: () => void;
};

export function AvatarPicker({ value, onChange, layout: mode = 'row', width = 0, onUploadPhoto }: AvatarPickerProps) {
  const { colors, spacing, radius, layout } = useTheme();
  const choices = (size: number) => avatars.map((_, i) => <Choice key={i} index={i} size={size} selected={value === i} onPress={() => onChange(i)} />);
  const gap = spacing.md;
  const upload = onUploadPhoto ? (
    <PressableScale
      onPress={onUploadPhoto}
      accessibilityLabel="Upload a photo"
      contentStyle={{ alignItems: 'center', justifyContent: 'center', minHeight: layout.buttonHeight.md, borderRadius: radius.pill, borderWidth: layout.focusRingWidth, borderStyle: 'dashed', borderColor: colors.control }}
    >
      <IconLabel icon={Camera} label="Upload a photo instead" variant="callout" weight="semibold" color="textMuted" />
    </PressableScale>
  ) : null;
  if (mode === 'row')
    return (
      <View style={{ gap, alignSelf: 'stretch' }}>
        <HScroll gap="xs" accessibilityRole="radiogroup" accessibilityLabel="Choose an avatar">
          {choices(ROW_SIZE)}
        </HScroll>
        {upload}
      </View>
    );
  return (
    <View style={{ gap }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }} accessibilityRole="radiogroup" accessibilityLabel="Choose an avatar">
        {choices(Math.floor((width - gap * (COLUMNS - 1)) / COLUMNS) - 12)}
      </View>
      {upload}
    </View>
  );
}

// Row-mode loading twin: the same HScroll of choice circles (ring space included).
export function AvatarPickerSkeleton({ count = 6 }: { count?: number }) {
  return (
    <View style={{ alignSelf: 'stretch' }}>
      <HScroll gap="xs" scrollEnabled={false}>
        {Array.from({ length: count }, (_, i) => (
          <View key={i} style={{ width: ROW_SIZE + 12, height: ROW_SIZE + 12, alignItems: 'center', justifyContent: 'center' }}>
            <Skeleton circle={ROW_SIZE} />
          </View>
        ))}
      </HScroll>
    </View>
  );
}

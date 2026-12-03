import { Check } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { BottomSheet, Divider, Icon, ListRow, PressableScale, Skeleton, SkeletonLine, Text, useDisclosure, useTheme } from '@/design-system';
import { MethodMark } from '@/components';
import { maskCard, type PaymentMethod } from '@/services';

export const methodSubtitle = (m: PaymentMethod) => (m.last4 ? `${m.type === 'bank' ? 'Account' : 'Card'} ${maskCard(m.last4)}` : m.holder);

export type MethodPickerProps = {
  methods: readonly PaymentMethod[];
  selectedId?: string;
  onChange: (id: string) => void;
  title: string;
  caption?: string;
};

// Box shared by MethodPicker and MethodPickerSkeleton.
function usePickerFrame() {
  const { colors, spacing, radius } = useTheme();
  return { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line } as const;
}

// MethodMark's default size.
const MARK = 40;

export function MethodPickerSkeleton() {
  const { radius } = useTheme();
  const frame = usePickerFrame();
  return (
    <View style={frame} accessibilityLabel="Loading payment methods" accessibilityRole="progressbar">
      <Skeleton width={MARK} height={MARK} radius={radius.sm} />
      <View style={{ flex: 1 }}>
        <SkeletonLine variant="footnote" width={60} />
        <SkeletonLine variant="bodyStrong" width="65%" />
      </View>
      <SkeletonLine variant="callout" width={56} />
    </View>
  );
}

export function MethodPicker({ methods, selectedId, onChange, title, caption }: MethodPickerProps) {
  const sheet = useDisclosure();
  const frame = usePickerFrame();
  const selected = methods.find((m) => m.id === selectedId) ?? methods[0];
  if (!selected) return null;
  return (
    <>
      <PressableScale
        onPress={sheet.open}
        haptic="selection"
        scaleTo={0.985}
        accessibilityLabel={`${caption ?? title}: ${selected.label}. Change`}
        contentStyle={frame}
      >
        <MethodMark method={selected} />
        <View style={{ flex: 1 }}>
          <Text variant="footnote" color="textMuted">
            {caption ?? title}
          </Text>
          <Text variant="bodyStrong" numberOfLines={1}>
            {selected.label}
          </Text>
        </View>
        <Text variant="callout" weight="bold" color="primary">
          Change
        </Text>
      </PressableScale>
      <BottomSheet visible={sheet.visible} onClose={sheet.close} title={title} snapPoints={['62%']}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {methods.map((m, i) => (
            <View key={m.id}>
              {i > 0 ? <Divider /> : null}
              <ListRow
                title={m.label}
                subtitle={methodSubtitle(m)}
                left={<MethodMark method={m} />}
                right={m.id === selected.id ? <Icon icon={Check} size="md" color="primary" /> : undefined}
                chevron={false}
                onPress={() => {
                  onChange(m.id);
                  sheet.close();
                }}
              />
            </View>
          ))}
        </ScrollView>
      </BottomSheet>
    </>
  );
}

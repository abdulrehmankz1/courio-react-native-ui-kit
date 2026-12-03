import { ArrowRight, Heart, Plus, Send, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, HoldToConfirm, IconButton, PressableScale, SwipeToConfirm, Text, toast, useTheme, type ButtonVariant } from '@/design-system';
import { useSafeAction } from '@/motion';

import { DemoRow } from '../components/DemoCard';
import type { ShowcaseSection } from '../types';

const variants: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'danger', 'social'];

function ButtonVariants() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      {variants.map((v) => (
        <Button key={v} label={v.charAt(0).toUpperCase() + v.slice(1)} variant={v} onPress={() => toast.show({ title: `${v} button` })} />
      ))}
    </View>
  );
}

function ButtonSizes() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Button label="Large" size="lg" rightIcon={ArrowRight} onPress={() => undefined} />
      <Button label="Medium" size="md" leftIcon={Send} onPress={() => undefined} />
      <Button label="Small" size="sm" fullWidth={false} onPress={() => undefined} />
    </View>
  );
}

function ButtonStates() {
  const { spacing } = useTheme();
  const [loading, setLoading] = useState(false);
  const runOnce = useSafeAction();
  return (
    <View style={{ gap: spacing.sm }}>
      <Button
        label={loading ? 'Booking' : 'Tap to load'}
        loading={loading}
        onPress={() => {
          setLoading(true);
          runOnce(() => setLoading(false), 1400);
        }}
      />
      <Button label="Disabled" disabled onPress={() => undefined} />
    </View>
  );
}

function IconButtons() {
  return (
    <DemoRow gap="md">
      {(['plain', 'tonal', 'filled', 'surface', 'outline'] as const).map((v) => (
        <IconButton key={v} icon={v === 'filled' ? Plus : Heart} label={`${v} icon button`} variant={v} onPress={() => undefined} />
      ))}
      <IconButton icon={Heart} label="With badge" variant="tonal" badge={3} />
    </DemoRow>
  );
}

function Pressables() {
  const { colors, spacing, radius } = useTheme();
  return (
    <DemoRow gap="md">
      {([0.98, 0.96, 0.92] as const).map((scale) => (
        <PressableScale key={scale} scaleTo={scale} onPress={() => undefined} accessibilityLabel={`Press scale ${scale}`} contentStyle={{ paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: colors.primarySoft }}>
          <Text variant="callout" weight="bold" color="primary">
            {scale}
          </Text>
        </PressableScale>
      ))}
    </DemoRow>
  );
}

function Confirms() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <SwipeToConfirm label="Swipe to pay" onConfirm={() => toast.success('Payment confirmed')} />
      <HoldToConfirm label="Hold to delete" onConfirm={() => toast.show({ title: 'Deleted', icon: Trash2, tone: 'error' })} />
    </View>
  );
}

export const buttons: ShowcaseSection = {
  id: 'buttons',
  title: 'Buttons',
  subtitle: 'Press feedback, haptics and ripple come built in.',
  entries: [
    { id: 'variants', title: 'Button variants', Demo: ButtonVariants },
    { id: 'sizes', title: 'Button sizes and icons', Demo: ButtonSizes },
    { id: 'states', title: 'Loading and disabled', Demo: ButtonStates },
    { id: 'icon-buttons', title: 'IconButton', note: 'plain, tonal, filled, surface, outline, badge', Demo: IconButtons },
    { id: 'pressable', title: 'PressableScale', note: 'The base touchable. Scale to 0.98, 0.96 or 0.92.', Demo: Pressables },
    { id: 'confirms', title: 'SwipeToConfirm and HoldToConfirm', note: 'For payments and destructive actions.', Demo: Confirms },
  ],
};

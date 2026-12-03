import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { AnimatedNumber, Card, Divider, Icon, PressableScale, Text, useTheme } from '@/design-system';
import { useEntering, useExiting, useLayoutTransition, useSpringValue } from '@/motion';
import { currencySymbol, formatMoney, type Money, type PriceLine } from '@/services';

// `hideTotal` is for screens that already show the total prominently, so the number never appears twice.
export type PriceBreakdownProps = { lines: readonly PriceLine[]; total: Money; caption?: string; defaultExpanded?: boolean; hideTotal?: boolean };

export function PriceBreakdown({ lines, total, caption, defaultExpanded = false, hideTotal = false }: PriceBreakdownProps) {
  const { spacing, layout, radius } = useTheme();
  const [open, setOpen] = useState(defaultExpanded);
  const entering = useEntering();
  const exiting = useExiting();
  const transition = useLayoutTransition();
  const turn = useSpringValue(open ? 180 : 0, 'snappy');
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));

  return (
    <Card padding="lg">
      <Animated.View layout={transition}>
        <PressableScale
          haptic="selection"
          scaleTo={1}
          radius={radius.md}
          onPress={() => setOpen((o) => !o)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={`${hideTotal ? '' : `Total ${formatMoney(total)}. `}${open ? 'Hide' : 'Show'} price breakdown`}
          contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: layout.minTouch }}
        >
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong">{hideTotal ? 'Price breakdown' : 'Total'}</Text>
            <Text variant="footnote" color="textMuted">
              {caption ?? (open ? 'Hide breakdown' : `${lines.length} items · tap for breakdown`)}
            </Text>
          </View>
          {hideTotal ? null : <AnimatedNumber value={total.amount} from={total.amount} prefix={currencySymbol(total.currency)} decimals={2} variant="title2" />}
          <Animated.View style={chevron}>
            <Icon icon={ChevronDown} size="md" color="textMuted" />
          </Animated.View>
        </PressableScale>
        {open ? (
          <Animated.View entering={entering(0, 'fade')} exiting={exiting} style={{ gap: spacing.sm, paddingTop: spacing.md }}>
            <Divider />
            {lines.map((l, i) => (
              <Animated.View key={l.id} entering={entering(i, 'fadeUp', 40)} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
                <Text variant="callout" color="textMuted" style={{ flex: 1 }}>
                  {l.label}
                </Text>
                <Text variant="callout" weight="semibold" color={l.kind === 'discount' ? 'success' : 'text'} tabular>
                  {formatMoney(l.amount, { sign: l.kind === 'discount' ? 'out' : undefined })}
                </Text>
              </Animated.View>
            ))}
          </Animated.View>
        ) : null}
      </Animated.View>
    </Card>
  );
}

import { LinearGradient } from 'expo-linear-gradient';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Icon, mix, PressableScale, Skeleton, Text, useTheme } from '@/design-system';
import { CardChip, CardContactless } from '@/illustrations';
import { useSpringValue } from '@/motion';
import { formatMoney, maskCard, type Money, type PaymentMethod } from '@/services';

// Card height and the strip each card behind the front one shows; shared with the skeleton.
export const PAYMENT_STACK = { cardHeight: 196, peek: 58 } as const;
const CARD_H = PAYMENT_STACK.cardHeight;
const PEEK = PAYMENT_STACK.peek;

function useFace(method: PaymentMethod): { face: readonly [string, string]; fg: string } {
  const { colors, illustration: p } = useTheme();
  if (method.type === 'wallet') return { face: [colors.primaryFill, colors.primaryFillPressed], fg: colors.onPrimary };
  if (method.brand === 'mastercard') return { face: [mix(p.mint, p.charcoal, 0.35), mix(p.mint, p.charcoal, 0.7)], fg: p.paper };
  return { face: [p.charcoalSoft, p.charcoal], fg: p.paper };
}

function StackCard({ method, position, count, selected, balance, onPress }: { method: PaymentMethod; position: number; count: number; selected: boolean; balance?: Money; onPress: () => void }) {
  const { colors, spacing, radius, shadow, isDark } = useTheme();
  const { face, fg } = useFace(method);
  const front = position === count - 1;
  const y = useSpringValue(position * PEEK, 'gentle');
  const s = useSpringValue(front ? 1 : 0.96, 'gentle');
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { scale: s.value }] }));
  const ink = { color: fg };
  const brand = method.type === 'wallet' ? 'Courio' : (method.brand ?? 'card').toUpperCase();
  return (
    <Animated.View
      style={[
        { position: 'absolute', left: 0, right: 0, height: CARD_H, zIndex: position + 1, borderRadius: radius.xl, backgroundColor: face[1], borderWidth: isDark ? 1 : 0, borderColor: colors.lineStrong, ...shadow(front ? 'lg' : 'sm') },
        style,
      ]}
    >
      <PressableScale
        onPress={onPress}
        haptic="selection"
        scaleTo={0.98}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={`${method.label}${method.last4 ? ` ending ${method.last4}` : ''}`}
        radius={radius.xl}
        style={{ flex: 1 }}
      >
        <LinearGradient colors={face} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ height: CARD_H, borderRadius: radius.xl, padding: spacing.xl, justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text variant="headline" style={ink}>
              {method.label}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Text variant="bodyStrong" style={ink}>
                {brand}
              </Text>
              {selected ? (
                <View accessibilityLabel="Selected" style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.successFill, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon icon={Check} size={14} tint={colors.onSuccess} strokeWidth={3} />
                </View>
              ) : null}
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <CardChip width={40} />
            <CardContactless width={22} color={fg} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <View>
              <Text variant="caption" style={[ink, { opacity: 0.86 }]}>
                {method.type === 'wallet' ? 'Available balance' : method.holder}
              </Text>
              <Text variant="title3" tabular style={ink}>
                {method.type === 'wallet' ? (balance ? formatMoney(balance) : '—') : maskCard(method.last4)}
              </Text>
            </View>
            {method.expiry ? (
              <Text variant="footnote" tabular style={[ink, { opacity: 0.8 }]}>
                {method.expiry}
              </Text>
            ) : null}
          </View>
        </LinearGradient>
      </PressableScale>
    </Animated.View>
  );
}

export type PaymentCardStackProps = { methods: readonly PaymentMethod[]; selectedId: string | null; balance?: Money; onSelect: (id: string) => void };

export function PaymentCardStack({ methods, selectedId, balance, onSelect }: PaymentCardStackProps) {
  const selectedIndex = methods.findIndex((m) => m.id === selectedId);
  const front = selectedIndex >= 0 ? selectedIndex : 0;
  const others = methods.filter((_, i) => i !== front);
  const height = paymentStackHeight(methods.length);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Cards and wallet" style={{ height }}>
      {methods.map((m, i) => {
        const position = i === front ? methods.length - 1 : others.indexOf(m);
        return <StackCard key={m.id} method={m} position={position} count={methods.length} selected={i === front && selectedIndex >= 0} balance={balance} onPress={() => onSelect(m.id)} />;
      })}
    </View>
  );
}

export const paymentStackHeight = (count: number) => CARD_H + PEEK * Math.max(0, count - 1);

export function PaymentCardStackSkeleton({ count = 3 }: { count?: number }) {
  const { radius } = useTheme();
  return (
    <View style={{ height: paymentStackHeight(count) }} testID="payment-stack-skeleton">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: i * PEEK, transform: [{ scale: i === count - 1 ? 1 : 0.96 }] }}>
          <Skeleton height={CARD_H} radius={radius.xl} />
        </View>
      ))}
    </View>
  );
}

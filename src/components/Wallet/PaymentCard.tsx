import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { Text, mix, useTheme, withAlpha } from '@/design-system';

import { CardNetworkMark, type CardNetwork } from './CardNetworkMark';

export type PaymentCardTone = 'brand' | 'ink' | 'soft';

export const CARD_ASPECT = 1.586;

export function useCardTone(tone: PaymentCardTone) {
  const { colors } = useTheme();
  if (tone === 'ink') return { gradient: [mix(colors.island, colors.primary, 0.28), colors.island] as const, fg: colors.onIsland, muted: colors.onIslandMuted };
  if (tone === 'soft') return { gradient: [colors.peach, mix(colors.peach, colors.surface, 0.5)] as const, fg: colors.text, muted: colors.textMuted };
  return { gradient: colors.gradientPrimary, fg: colors.onPrimary, muted: withAlpha(colors.onPrimary, 0.74) };
}

export type PaymentCardProps = {
  number: string;
  holder: string;
  expiry: string;
  network?: CardNetwork;
  tone?: PaymentCardTone;
  label?: string;
  testID?: string;
};

export function PaymentCard({ number, holder, expiry, network = 'unknown', tone = 'brand', label, testID }: PaymentCardProps) {
  const { spacing, radius, shadow } = useTheme();
  const t = useCardTone(tone);
  return (
    <LinearGradient
      testID={testID}
      colors={t.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ aspectRatio: CARD_ASPECT, borderRadius: radius.xl, padding: spacing.xl, justifyContent: 'space-between', overflow: 'hidden', ...shadow('lg') }}
    >
      <View pointerEvents="none" style={{ position: 'absolute', end: -60, top: -70, width: 220, height: 220, borderRadius: 110, backgroundColor: withAlpha(t.fg, 0.07) }} />
      <View pointerEvents="none" style={{ position: 'absolute', end: 20, bottom: -110, width: 200, height: 200, borderRadius: 100, backgroundColor: withAlpha(t.fg, 0.05) }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Svg width={38} height={28} viewBox="0 0 38 28">
          <Rect x={1} y={1} width={36} height={26} rx={6} fill={withAlpha(t.fg, 0.22)} stroke={withAlpha(t.fg, 0.6)} strokeWidth={1.5} />
          <Rect x={12} y={8} width={14} height={12} rx={3} fill="none" stroke={withAlpha(t.fg, 0.55)} strokeWidth={1.3} />
          <Path d="M1 14 H12 M26 14 H37 M19 1 V8 M19 20 V27" stroke={withAlpha(t.fg, 0.55)} strokeWidth={1.3} fill="none" />
        </Svg>
        <Text variant="callout" weight="bold" style={{ color: t.fg }}>
          {label ?? 'Courio'}
        </Text>
      </View>
      <Text variant="title2" tabular ltr numberOfLines={1} adjustsFontSizeToFit style={{ color: t.fg, letterSpacing: 1.5 }}>
        {number}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.md }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="caption" style={{ color: t.muted }} uppercase>
            Card holder
          </Text>
          <Text variant="callout" weight="bold" numberOfLines={1} style={{ color: t.fg }} uppercase>
            {holder}
          </Text>
        </View>
        <View style={{ gap: 2 }}>
          <Text variant="caption" style={{ color: t.muted }} uppercase>
            Expires
          </Text>
          <Text variant="callout" weight="bold" tabular style={{ color: t.fg }}>
            {expiry}
          </Text>
        </View>
        <CardNetworkMark network={network} tint={t.fg} size={44} />
      </View>
    </LinearGradient>
  );
}

export type PaymentCardBackProps = { cvc?: string; tone?: PaymentCardTone; note?: string };

export function PaymentCardBack({ cvc = '•••', tone = 'brand', note = 'Issued by Courio Pay. Keep this number private.' }: PaymentCardBackProps) {
  const { spacing, radius, colors, shadow } = useTheme();
  const t = useCardTone(tone);
  return (
    <LinearGradient
      colors={t.gradient}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={{ aspectRatio: CARD_ASPECT, borderRadius: radius.xl, paddingVertical: spacing.xl, justifyContent: 'space-between', overflow: 'hidden', ...shadow('lg') }}
    >
      <View style={{ height: 40, backgroundColor: withAlpha(colors.island, 0.55) }} />
      <View style={{ paddingHorizontal: spacing.xl, gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flex: 1, height: 36, borderRadius: radius.xs, backgroundColor: withAlpha(t.fg, 0.85), justifyContent: 'center', paddingHorizontal: spacing.md }}>
            <View style={{ height: 2, backgroundColor: withAlpha(colors.island, 0.18) }} />
          </View>
          <View style={{ minWidth: 60, height: 36, borderRadius: radius.xs, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="bodyStrong" tabular>
              {cvc}
            </Text>
          </View>
        </View>
        <Text variant="caption" style={{ color: t.muted }} numberOfLines={2}>
          {note}
        </Text>
      </View>
    </LinearGradient>
  );
}

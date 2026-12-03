import Svg, { Path, Rect } from 'react-native-svg';

import type { CardBrand } from '@/services';

export type CardNetwork = CardBrand | 'unknown';

export const NETWORK_LABEL: Record<CardNetwork, string> = { visa: 'Visa', mastercard: 'Mastercard', amex: 'Amex', unknown: 'Card' };

export type CardNetworkMarkProps = { network: CardNetwork; tint: string; size?: number };

export function CardNetworkMark({ network, tint, size = 40 }: CardNetworkMarkProps) {
  const h = size * 0.64;
  return (
    <Svg width={size} height={h} viewBox="0 0 40 26" accessibilityLabel={NETWORK_LABEL[network]} accessibilityRole="image">
      {network === 'mastercard' ? (
        <>
          <Rect x={3} y={3} width={34} height={5} rx={2.5} fill={tint} />
          <Rect x={3} y={10.5} width={24} height={5} rx={2.5} fill={tint} opacity={0.7} />
          <Rect x={3} y={18} width={14} height={5} rx={2.5} fill={tint} opacity={0.4} />
        </>
      ) : network === 'visa' ? (
        <>
          <Path d="M3 4 L13 22 L17 22 L9 4 Z" fill={tint} />
          <Path d="M15 4 L25 22 L29 22 L21 4 Z" fill={tint} opacity={0.65} />
          <Path d="M27 4 L37 22 L40 22 L32 4 Z" fill={tint} opacity={0.35} />
        </>
      ) : network === 'amex' ? (
        <>
          <Rect x={2} y={2} width={36} height={22} rx={5} fill="none" stroke={tint} strokeWidth={2.5} />
          <Path d="M8 18 L20 8 L32 18" fill="none" stroke={tint} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <Rect x={2} y={2} width={36} height={22} rx={5} fill="none" stroke={tint} strokeWidth={2.5} />
          <Rect x={8} y={9} width={10} height={8} rx={2} fill={tint} opacity={0.8} />
        </>
      )}
    </Svg>
  );
}

import type { ReactNode } from 'react';
import { Defs, G, Path, Rect } from 'react-native-svg';
import { Art, Lin, url, useArt, type IllustrationProps } from './base';
import { IsoBox } from './parts';

export type ParcelSize = 'small' | 'medium' | 'large';

const SIZES: Record<ParcelSize, { x: number; y: number; w: number; h: number }> = {
  small: { x: 34, y: 52, w: 52, h: 30 },
  medium: { x: 24, y: 30, w: 72, h: 42 },
  large: { x: 12, y: 10, w: 96, h: 52 },
};

// Parcel on a shared 120×120 viewBox so the three sizes compare at the same scale.
export function ParcelBox({ variant = 'medium', ...props }: IllustrationProps & { variant?: ParcelSize }) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[120, 120]} size={120} accessibilityLabel={props.accessibilityLabel ?? `${variant} parcel`} {...props}>
      <IsoBox p={p} id={id} {...SIZES[variant]} />
    </Art>
  );
}

export const ParcelSmall = (props: IllustrationProps) => <ParcelBox variant="small" {...props} />;
export const ParcelMedium = (props: IllustrationProps) => <ParcelBox variant="medium" {...props} />;
export const ParcelLarge = (props: IllustrationProps) => <ParcelBox variant="large" {...props} />;

// Generic EMV-style chip, viewBox 40×30.
export function CardChip(props: IllustrationProps) {
  const { id } = useArt(props);
  return (
    <Art vb={[40, 30]} {...props}>
      <Defs>
        <Lin id={id('chip')} from="#FBE3A6" to="#D9A443" />
      </Defs>
      <Rect width={40} height={30} rx={6} fill={url(id('chip'))} />
      <Path d="M0 10H13M0 20H13M27 10H40M27 20H40M13 0V30M27 0V30M13 15H27" stroke="#B07E26" strokeOpacity={0.6} strokeWidth={1.4} fill="none" />
    </Art>
  );
}

// Contactless waves, viewBox 24×24, white by default for use on card faces.
export function CardContactless({ color = '#FFFFFF', ...props }: IllustrationProps & { color?: string }) {
  return (
    <Art vb={[24, 24]} {...props}>
      <G stroke={color} strokeWidth={2} strokeLinecap="round" fill="none">
        <Path d="M7 8C8.5 10.5 8.5 13.5 7 16" />
        <Path d="M11 5.5C13.5 9.5 13.5 14.5 11 18.5" />
        <Path d="M15 3C18.5 8.5 18.5 15.5 15 21" />
      </G>
    </Art>
  );
}

export type CardMark = 'orbit' | 'prism' | 'wave' | 'tile';

// Abstract, brand-free network marks for card faces, viewBox 48×32. Pair with a plain-text network name.
export function CardBrand({ variant = 'orbit', color = '#FFFFFF', ...props }: IllustrationProps & { variant?: CardMark; color?: string }) {
  const marks: Record<CardMark, ReactNode> = {
    orbit: (
      <G fill={color}>
        <Rect x={14} y={6} width={20} height={20} rx={5} transform="rotate(45 24 16)" opacity={0.45} />
        <Rect x={19} y={11} width={10} height={10} rx={2.5} transform="rotate(45 24 16)" />
      </G>
    ),
    prism: (
      <G fill={color}>
        <Path d="M24 3L38 28H10Z" opacity={0.55} />
        <Path d="M24 3L38 28H24Z" />
      </G>
    ),
    wave: (
      <G stroke={color} strokeWidth={3} strokeLinecap="round" fill="none">
        <Path d="M8 11C14 6 18 16 24 11C30 6 34 16 40 11" />
        <Path d="M8 21C14 16 18 26 24 21C30 16 34 26 40 21" opacity={0.6} />
      </G>
    ),
    tile: (
      <G fill={color}>
        <Rect x={10} y={6} width={28} height={5} rx={2.5} />
        <Rect x={14} y={13.5} width={24} height={5} rx={2.5} opacity={0.7} />
        <Rect x={18} y={21} width={20} height={5} rx={2.5} opacity={0.45} />
      </G>
    ),
  };
  return (
    <Art vb={[48, 32]} {...props}>
      {marks[variant]}
    </Art>
  );
}

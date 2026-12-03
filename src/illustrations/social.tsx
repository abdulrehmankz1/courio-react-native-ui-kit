import Svg, { Path } from 'react-native-svg';

export type GlyphProps = { size?: number; color: string };

const APPLE_BODY =
  'M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8C6.9 7.5 5.5 8.4 4.7 9.8c-1.6 2.8-.4 6.9 1.2 9.1.8 1.1 1.7 2.3 2.9 2.3 1.1 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.8-2.2c.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.7Z';
const APPLE_LEAF = 'M14.2 5.9c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2.1-.5 2.7-1.3Z';

// Monochrome sign-in glyphs drawn for the kit; decorative, the button carries the label.
export function AppleGlyph({ size = 20, color }: GlyphProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d={APPLE_BODY} fill={color} />
      <Path d={APPLE_LEAF} fill={color} />
    </Svg>
  );
}

export function GoogleGlyph({ size = 20, color }: GlyphProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d="M17.66 6.34A8 8 0 1 0 20 12H12.5" stroke={color} strokeWidth={3} fill="none" strokeLinejoin="round" />
    </Svg>
  );
}

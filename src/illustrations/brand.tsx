import { Circle, Defs, G, Path } from 'react-native-svg';
import { Art, Lin, url, useArt, type IllustrationProps } from './base';
import { mix, type Palette } from './palette';

type Shape = { p: Palette; id: (n: string) => string };

const PIN = 'M32 60C27.5 54.5 10 41.5 10 26A22 22 0 0 1 54 26C54 41.5 36.5 54.5 32 60Z';

function MarkShape({ p, id }: Shape) {
  return (
    <G>
      <Defs>
        <Lin id={id('pin')} from={p.primaryLight} to={p.primaryDeep} x1={0.2} y1={0} x2={0.8} y2={1} />
        <Lin id={id('top')} from={p.onPrimary} to={mix(p.primary, p.onPrimary, 0.9)} />
        <Lin id={id('side')} from={mix(p.primary, p.onPrimary, 0.6)} to={mix(p.primary, p.onPrimary, 0.3)} x1={0} y1={0} x2={0} y2={1} />
      </Defs>
      <Path d={PIN} fill={url(id('pin'))} />
      <G transform="translate(32 27) scale(1.32) translate(-32 -28.5)">
      <Path d="M21 22.5L32 17L43 22.5L32 28Z" fill={url(id('top'))} />
      <Path d="M21 22.5L32 28V40L21 34.5Z" fill={mix(p.primary, p.onPrimary, 0.82)} />
      <Path d="M43 22.5L32 28V40L43 34.5Z" fill={url(id('side'))} />
      <Path d="M25.5 20.25L36.5 25.75V30.5L34 29.25V26.9L23 21.4Z" fill={p.primary} opacity={0.85} />
      </G>
    </G>
  );
}

export function Logo(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[64, 64]} accessibilityLabel="Courio" {...props}>
      <MarkShape p={p} id={id} />
    </Art>
  );
}

const STROKE = { strokeWidth: 6.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };

function WordShape({ p }: { p: Palette }) {
  return (
    <G>
      <G stroke={p.ink} {...STROKE}>
        <Path d="M24.1 10.4A11.2 11.2 0 1 0 24.1 26.6" />
        <Circle cx={39.5} cy={22.5} r={7.2} />
        <Path d="M54.6 15.3V25.1A7.2 7.2 0 0 0 69 25.1V15.3M69 15.3V29.6" />
        <Path d="M78.6 29.6V22.6A7.3 7.3 0 0 1 86.3 15.3" />
      </G>
      <G stroke={p.primary} {...STROKE}>
        <Path d="M96 15.3V29.6" />
        <Circle cx={113.2} cy={22.5} r={7.2} />
      </G>
      <Circle cx={96} cy={5.8} r={3.7} fill={p.primary} />
    </G>
  );
}

export function Wordmark(props: IllustrationProps) {
  const { p } = useArt(props);
  return (
    <Art vb={[124, 36]} accessibilityLabel="Courio" {...props}>
      <WordShape p={p} />
    </Art>
  );
}

export function LogoLockup(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[168, 48]} accessibilityLabel="Courio" {...props}>
      <G transform="translate(-6 -1) scale(0.78)">
        <MarkShape p={p} id={id} />
      </G>
      <G transform="translate(44 6)">
        <WordShape p={p} />
      </G>
    </Art>
  );
}

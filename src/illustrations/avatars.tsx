import type { ReactNode } from 'react';
import { Circle, ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Art, url, useArt, type IllustrationProps } from './base';
import { hairTones, skinTones, type Palette } from './palette';

type Hair = 'long' | 'curly' | 'scarf' | 'short' | 'bald' | 'bun' | 'bob' | 'cap';

type AvatarSpec = {
  skin: string;
  hair: Hair;
  hairColor: string;
  shirt: (p: Palette) => string;
  bg: (p: Palette) => string;
  beard?: boolean;
  glasses?: boolean;
};

const HEAD = 'M31 44C31 32 38.5 25 48 25C57.5 25 65 32 65 44C65 56 57.5 64 48 64C38.5 64 31 56 31 44Z';

function hairBack(s: AvatarSpec): ReactNode {
  const c = s.hairColor;
  switch (s.hair) {
    case 'long':
      return <Path d="M27 46C26 27 36 19 48 19C60 19 70 27 69 46L71 74C62 79 34 79 25 74Z" fill={c} />;
    case 'curly':
      return (
        <G fill={c}>
          {[[30, 40], [28, 30], [34, 21], [43, 16], [53, 16], [62, 21], [68, 30], [66, 40], [48, 20]].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={9.5} />
          ))}
        </G>
      );
    case 'scarf':
      return <Path d="M22 62C20 34 31 17 48 17C65 17 76 34 74 62C73 72 64 78 48 80C32 78 23 72 22 62Z" fill={c} />;
    case 'bun':
      return <Circle cx={48} cy={17} r={8.5} fill={c} />;
    case 'bob':
      return <Path d="M28 52C26 29 36 20 48 20C60 20 70 29 68 52C67 58 62 60 59 57H37C34 60 29 58 28 52Z" fill={c} />;
    default:
      return null;
  }
}

function hairFront(s: AvatarSpec, p: Palette): ReactNode {
  const c = s.hairColor;
  switch (s.hair) {
    case 'long':
      return <Path d="M31 41C32 29 40 24 50 24C58 25 64 30 65 41C58 35 46 33 31 41Z" fill={c} />;
    case 'curly':
      return <Path d="M32 38C34 29 40 26 48 26C56 26 62 29 64 38C58 33 38 33 32 38Z" fill={c} />;
    case 'scarf':
      return <Path d="M31 40C32 30 39 25 48 25C57 25 64 30 65 40C64 33 58 29 48 29C38 29 32 33 31 40Z" fill={c} opacity={0.6} />;
    case 'short':
    case 'bun':
      return <Path d="M31 42C30 29 38 23 48 23C59 23 66 29 65 42C62 34 56 31 48 31C40 31 34 34 31 42Z" fill={c} />;
    case 'bob':
      return <Path d="M31 42C31 30 39 24 49 24C58 24 65 30 65 40C56 38 46 34 40 30C38 35 35 39 31 42Z" fill={c} />;
    case 'bald':
      return <Path d="M33 38C35 30 41 26 48 26C55 26 61 30 63 38C58 34 38 34 33 38Z" fill="#000000" opacity={0.08} />;
    case 'cap':
      return (
        <G>
          <Path d="M31 40C31 28 39 21 48 21C57 21 65 28 65 40C58 37 38 37 31 40Z" fill={p.primary} />
          <Path d="M44 39C52 36 66 36 74 40C70 43 54 43 44 41Z" fill={p.primaryDeep} />
          <Circle cx={48} cy={29} r={2.6} fill="#FFFFFF" />
        </G>
      );
  }
}

const SPECS: AvatarSpec[] = [
  { skin: skinTones[0], hair: 'long', hairColor: hairTones[2], shirt: (p) => p.primary, bg: (p) => p.primarySoft },
  { skin: skinTones[3], hair: 'curly', hairColor: hairTones[0], shirt: (p) => p.mint, bg: () => '#D8F3EA' },
  { skin: skinTones[1], hair: 'scarf', hairColor: '#6C4FC4', shirt: () => '#5A3FA8', bg: () => '#ECE6FD' },
  { skin: skinTones[2], hair: 'short', hairColor: hairTones[4], shirt: (p) => p.sky, bg: () => '#DCEBFD', beard: true },
  { skin: skinTones[0], hair: 'bald', hairColor: hairTones[5], shirt: (p) => p.charcoalSoft, bg: (p) => p.stone, glasses: true, beard: true },
  { skin: skinTones[4], hair: 'bun', hairColor: hairTones[4], shirt: (p) => p.sun, bg: () => '#FFF0C7' },
  { skin: skinTones[1], hair: 'bob', hairColor: hairTones[3], shirt: (p) => p.berry, bg: () => '#FCE3EA' },
  { skin: skinTones[2], hair: 'cap', hairColor: hairTones[1], shirt: (p) => p.primaryDeep, bg: (p) => p.primarySoft, glasses: true },
];

function AvatarShape({ s, p, clip }: { s: AvatarSpec; p: Palette; clip: string }) {
  return (
    <G>
      <Defs>
        <ClipPath id={clip}>
          <Circle cx={48} cy={48} r={48} />
        </ClipPath>
      </Defs>
      <G clipPath={url(clip)}>
        <Rect width={96} height={96} fill={s.bg(p)} />
        <Circle cx={22} cy={18} r={30} fill="#FFFFFF" opacity={0.25} />
        {hairBack(s)}
        <Path d="M12 100C14 79 29 70 48 70C67 70 82 79 84 100Z" fill={s.shirt(p)} />
        <Path d="M40 70C42 76 54 76 56 70Z" fill="#000000" opacity={0.1} />
        <Rect x={41} y={56} width={14} height={18} rx={6} fill={s.skin} />
        <Rect x={41} y={58} width={14} height={7} fill="#000000" opacity={0.1} />
        {s.hair === 'scarf' ? <Path d="M24 66C30 78 66 78 72 66L80 100H16Z" fill={s.hairColor} /> : null}
        {s.hair === 'scarf' ? null : (
          <G>
            <Ellipse cx={31.5} cy={46} rx={3.6} ry={5} fill={s.skin} />
            <Ellipse cx={64.5} cy={46} rx={3.6} ry={5} fill={s.skin} />
          </G>
        )}
        <Path d={HEAD} fill={s.skin} />
        <Path d="M56 27C62 31 65 37 65 44C65 54 60 61 53 63C58 56 60 48 59 41C58.5 35 57.5 31 56 27Z" fill="#000000" opacity={0.08} />
        {s.beard ? <Path d="M31.5 44C31 58 39 65 48 65C57 65 65 58 64.5 44C62 52 57 55 48 55C39 55 34 52 31.5 44Z" fill={s.hairColor} /> : null}
        {hairFront(s, p)}
        <Path d="M38.5 41.5H44M52 41.5H57.5" stroke="#2B211C" strokeWidth={1.8} strokeLinecap="round" opacity={0.85} />
        <Circle cx={41.5} cy={46.5} r={1.9} fill="#1F1915" />
        <Circle cx={54.5} cy={46.5} r={1.9} fill="#1F1915" />
        {s.glasses ? (
          <G stroke={p.charcoal} strokeWidth={1.6} fill="none">
            <Circle cx={41.5} cy={46.5} r={5} />
            <Circle cx={54.5} cy={46.5} r={5} />
            <Path d="M46.5 46.5H49.5" />
          </G>
        ) : null}
        <Ellipse cx={37} cy={53} rx={3} ry={1.8} fill={p.berry} opacity={0.18} />
        <Ellipse cx={59} cy={53} rx={3} ry={1.8} fill={p.berry} opacity={0.18} />
        <Path d="M43.5 55C46 57.5 50 57.5 52.5 55" stroke={s.beard ? '#FFFFFF' : '#7A2E22'} strokeOpacity={s.beard ? 0.8 : 1} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      </G>
    </G>
  );
}

function makeAvatar(i: number) {
  return function Avatar(props: IllustrationProps) {
    const { p, id } = useArt(props);
    return (
      <Art vb={[96, 96]} size={96} {...props}>
        <AvatarShape s={SPECS[i]} p={p} clip={id('av')} />
      </Art>
    );
  };
}

export const Avatar1 = makeAvatar(0);
export const Avatar2 = makeAvatar(1);
export const Avatar3 = makeAvatar(2);
export const Avatar4 = makeAvatar(3);
export const Avatar5 = makeAvatar(4);
export const Avatar6 = makeAvatar(5);
export const Avatar7 = makeAvatar(6);
export const Avatar8 = makeAvatar(7);

export const avatars = [Avatar1, Avatar2, Avatar3, Avatar4, Avatar5, Avatar6, Avatar7, Avatar8] as const;

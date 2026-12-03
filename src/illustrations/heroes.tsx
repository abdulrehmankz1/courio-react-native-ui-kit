import type { ReactNode } from 'react';
import { Circle, Defs, G, Path, Rect } from 'react-native-svg';
import { Art, Lin, url, useArt, type IllustrationProps } from './base';
import { CheckBadge, PinShape, Sparkle, line, type ShapeProps } from './parts';
import { ScooterShape } from './splash';

// Auth hero route on its 360×240 viewBox; the bottom ~40 units may sit under a card.
export const authHeroRoute = 'M-10 262C70 232 58 162 140 150C222 138 232 84 300 70';

const BLOCKS: [number, number, number, number][] = [
  [150, -10, 64, 52], [226, -10, 50, 40], [288, -6, 80, 36], [196, 56, 46, 40], [330, 44, 40, 60],
  [254, 112, 60, 30], [102, 40, 34, 46], [36, 112, 46, 34], [300, 200, 70, 50], [0, 30, 20, 60], [180, 206, 70, 44],
];

function CityBlocks({ p }: ShapeProps) {
  return (
    <G>
      {BLOCKS.map(([x, y, w, h], i) => (
        <G key={i} opacity={i % 3 === 0 ? 0.9 : 0.65}>
          <Rect x={x} y={y + 5} width={w} height={h} rx={10} fill={p.peachDeep} />
          <Rect x={x} y={y} width={w} height={h} rx={10} fill={p.peach} />
        </G>
      ))}
    </G>
  );
}

function FloatCard({ p, x, y, w, h, children }: ShapeProps & { x: number; y: number; w: number; h: number; children: ReactNode }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      <Rect x={4} y={7} width={w} height={h} rx={14} fill={p.shadow} opacity={0.12} />
      <Rect width={w} height={h} rx={14} fill={p.paper} />
      {children}
    </G>
  );
}

export function AuthHeroRoute(props: IllustrationProps) {
  const { p, id } = useArt(props);
  const s = { p, id };
  return (
    <Art vb={[360, 240]} {...props}>
      <Defs>
        <Lin id={id('route')} from={p.primaryLight} to={p.primaryDeep} x1={0} y1={1} x2={1} y2={0} />
        <Lin id={id('cap')} from={p.primaryLight} to={p.primaryDeep} />
      </Defs>
      <CityBlocks {...s} />
      <Path d={authHeroRoute} stroke={p.paper} strokeWidth={22} strokeLinecap="round" fill="none" />
      <Path d={authHeroRoute} stroke={url(id('route'))} strokeWidth={8} strokeLinecap="round" fill="none" />
      <Path d={authHeroRoute} stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={2} strokeDasharray="6 10" strokeLinecap="round" fill="none" />
      <G transform="translate(99.8 164) rotate(-32)">
        <Rect x={-26} y={-15} width={52} height={30} rx={15} fill={p.shadow} opacity={0.14} transform="translate(3 5)" />
        <Rect x={-26} y={-15} width={52} height={30} rx={15} fill={url(id('cap'))} />
        <Path d="M-14 -4L-6 -8L2 -4L-6 0Z" fill="#FFFFFF" />
        <Path d="M-14 -4L-6 0V8L-14 4Z" fill="#FFFFFF" opacity={0.8} />
        <Path d="M2 -4L-6 0V8L2 4Z" fill="#FFFFFF" opacity={0.6} />
        <Rect x={7} y={-3} width={11} height={3} rx={1.5} fill="#FFFFFF" />
        <Rect x={7} y={3} width={7} height={3} rx={1.5} fill="#FFFFFF" opacity={0.6} />
      </G>
      <G transform="translate(204.3 126.1) rotate(57) scale(0.72) translate(-30 -60)">
        <ScooterShape p={p} id={id} />
      </G>
      <Circle cx={300} cy={70} r={18} fill={p.primary} opacity={0.16} />
      <PinShape {...s} x={300} y={72} s={0.82} />
      <FloatCard {...s} x={22} y={24} w={128} h={52}>
        <Circle cx={26} cy={26} r={14} fill={p.primarySoft} />
        <Circle cx={26} cy={26} r={7.5} fill="none" stroke={p.primary} strokeWidth={2.2} />
        <Path d="M26 22V26L29 27.6" stroke={p.primary} strokeWidth={2} strokeLinecap="round" fill="none" />
        {line(48, 16, 48, p.ink, 6)}
        {line(48, 29, 64, p.stoneDeep, 4)}
        {line(48, 37, 40, p.stoneDeep, 4)}
      </FloatCard>
      <FloatCard {...s} x={214} y={140} w={124} h={54}>
        <Circle cx={24} cy={27} r={12} fill={p.success} />
        <Path d="M18.5 27L22.5 31L29.5 23.5" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {line(44, 16, 54, p.ink, 6)}
        <Rect x={44} y={32} width={66} height={6} rx={3} fill={p.stone} />
        <Rect x={44} y={32} width={46} height={6} rx={3} fill={p.primary} />
      </FloatCard>
      <Sparkle x={196} y={36} s={0.9} fill={p.sun} />
      <Circle cx={340} cy={124} r={4} fill={p.primary} opacity={0.5} />
    </Art>
  );
}

function SideBike({ p, id }: ShapeProps) {
  return (
    <G>
      <Defs>
        <Lin id={id('rb')} from={p.primaryLight} to={p.primaryDeep} />
        <Lin id={id('rbox')} from={p.kraftLight} to={p.kraftDeep} x1={0} y1={0} x2={0.4} y2={1} />
      </Defs>
      <Rect x={14} y={20} width={44} height={36} rx={6} fill={url(id('rbox'))} />
      <Rect x={14} y={20} width={44} height={9} rx={4.5} fill="#FFFFFF" opacity={0.22} />
      <Rect x={32} y={20} width={8} height={36} fill={p.tape} />
      <Path d="M100 40L116 96" stroke={p.charcoal} strokeWidth={6} strokeLinecap="round" />
      <Path d="M8 88C8 68 22 58 40 58H72L82 82H22Z" fill={url(id('rb'))} />
      <Path d="M16 66C24 62 34 61 44 61" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={4} strokeLinecap="round" fill="none" />
      <Rect x={36} y={78} width={58} height={10} rx={5} fill={p.primaryDeep} />
      <Path d="M82 86L96 40H108L100 86Z" fill={url(id('rb'))} />
      <Rect x={30} y={48} width={40} height={11} rx={5.5} fill={p.charcoal} />
      <Rect x={90} y={32} width={26} height={7} rx={3.5} fill={p.charcoal} />
      <Rect x={106} y={46} width={9} height={8} rx={3} fill={p.sun} />
      {[22, 112].map((cx) => (
        <G key={cx}>
          <Circle cx={cx} cy={98} r={16} fill={p.charcoal} />
          <Circle cx={cx} cy={98} r={7} fill={p.stone} />
          <Circle cx={cx} cy={98} r={2.5} fill={p.charcoalSoft} />
        </G>
      ))}
    </G>
  );
}

// Rider onboarding hero, 360×240; bottom ~40 units may sit under a card.
export function RiderHero(props: IllustrationProps) {
  const { p, id } = useArt(props);
  const s = { p, id };
  const bars = [18, 28, 22, 36, 30];
  return (
    <Art vb={[360, 240]} {...props}>
      <Defs>
        <Lin id={id('shield')} from={p.primaryLight} to={p.primaryDeep} x1={0.1} y1={0} x2={0.9} y2={1} />
      </Defs>
      <CityBlocks {...s} />
      <Path d="M-10 214H370" stroke={p.road} strokeWidth={36} />
      <Path d="M-10 214H370" stroke={p.paper} strokeOpacity={0.9} strokeWidth={3} strokeDasharray="16 14" />
      <Path d="M150 160C200 150 230 120 290 112" stroke={p.primary} strokeWidth={3} strokeDasharray="2 8" strokeLinecap="round" fill="none" />
      <PinShape {...s} x={296} y={114} s={0.7} />
      <G opacity={0.9}>
        <Rect x={4} y={150} width={36} height={6} rx={3} fill={p.primary} opacity={0.5} />
        <Rect x={14} y={166} width={26} height={6} rx={3} fill={p.primaryMuted} />
      </G>
      <G transform="translate(44 96)">
        <SideBike {...s} />
      </G>
      <G transform="translate(4 0)">
        <Rect x={186 + 4} y={22 + 7} width={140} height={86} rx={16} fill={p.shadow} opacity={0.12} />
        <Rect x={186} y={22} width={140} height={86} rx={16} fill={p.paper} />
        <Circle cx={208} cy={44} r={11} fill={p.sun} />
        <Circle cx={208} cy={44} r={6} fill="none" stroke="#FFFFFF" strokeWidth={2} />
        {line(226, 36, 46, p.stoneDeep, 4)}
        {line(226, 46, 60, p.ink, 7)}
        {bars.map((h, i) => (
          <Rect key={i} x={202 + i * 22} y={96 - h} width={13} height={h} rx={4} fill={i === 3 ? p.primary : p.primarySoft} />
        ))}
      </G>
      <G transform="translate(140 18)">
        <Path d="M2 6L22 0L42 6V22C42 36 33 45 22 50C11 45 2 36 2 22Z" fill={p.shadow} opacity={0.12} transform="translate(3 4)" />
        <Path d="M2 6L22 0L42 6V22C42 36 33 45 22 50C11 45 2 36 2 22Z" fill={url(id('shield'))} />
        <Path d="M14 24L20 30L31 18" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </G>
      <CheckBadge p={p} x={328} y={168} r={14} />
      <Sparkle x={112} y={50} s={0.9} fill={p.sun} />
    </Art>
  );
}

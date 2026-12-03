import { Circle, Defs, G, Path, Rect } from 'react-native-svg';
import { Art, Lin, Shadow, url, useArt, type IllustrationProps } from './base';
import type { Palette } from './palette';

type Shape = { p: Palette; id: (n: string) => string };

// Truck viewBox 240×150 facing right; place a Wheel (viewBox 40×40, pivot 20,20) centred on each wheel point.
export const truckGeometry = {
  viewBox: [240, 150] as const,
  wheels: [
    { cx: 56, cy: 122, r: 20 },
    { cx: 190, cy: 122, r: 20 },
  ],
};

function WheelShape({ p, id, k = '' }: Shape & { k?: string }) {
  return (
    <G>
      <Defs>
        <Lin id={id('rim' + k)} from="#FFFFFF" to={p.stoneDeep} />
      </Defs>
      <Circle cx={20} cy={20} r={19} fill={p.charcoal} />
      <Circle cx={20} cy={20} r={15.5} fill="#3A322C" />
      <Circle cx={20} cy={20} r={10} fill={url(id('rim' + k))} />
      <Rect x={18.6} y={11} width={2.8} height={18} rx={1.4} fill={p.stoneDeep} />
      <Rect x={11} y={18.6} width={18} height={2.8} rx={1.4} fill={p.stoneDeep} />
      <Circle cx={20} cy={20} r={3.6} fill={p.primary} />
      <Circle cx={20} cy={11.5} r={1.4} fill={p.primary} />
    </G>
  );
}

export function Wheel(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[40, 40]} {...props}>
      <WheelShape p={p} id={id} />
    </Art>
  );
}

function TruckBodyShape({ p, id }: Shape) {
  return (
    <G>
      <Defs>
        <Lin id={id('box')} from={p.primaryLight} to={p.primaryDeep} x1={0} y1={0} x2={0.6} y2={1} />
        <Lin id={id('cab')} from={p.paper} to={p.surfaceAlt} x1={0} y1={0} x2={0.4} y2={1} />
        <Lin id={id('glass')} from="#BFE0FF" to="#5E8FC4" x1={0} y1={0} x2={1} y2={1} />
      </Defs>
      <Shadow cx={124} cy={142} rx={108} ry={6} color={p.shadow} opacity={0.14} />
      <Rect x={10} y={18} width={146} height={94} rx={12} fill={url(id('box'))} />
      <Rect x={10} y={18} width={146} height={10} rx={5} fill={p.onPrimary} opacity={0.18} />
      <Rect x={10} y={84} width={146} height={10} fill={p.primaryDeep} opacity={0.6} />
      <G transform="translate(34 34) scale(0.62)">
        <Path d="M32 60C27.5 54.5 10 41.5 10 26A22 22 0 0 1 54 26C54 41.5 36.5 54.5 32 60Z" fill={p.onPrimary} />
        <Path d="M21 22.5L32 17L43 22.5L32 28Z" fill={p.primarySoft} />
        <Path d="M21 22.5L32 28V40L21 34.5Z" fill={p.primaryLight} />
        <Path d="M43 22.5L32 28V40L43 34.5Z" fill={p.primary} />
      </G>
      <Rect x={82} y={44} width={54} height={8} rx={4} fill={p.onPrimary} opacity={0.92} />
      <Rect x={82} y={58} width={34} height={6} rx={3} fill={p.onPrimary} opacity={0.55} />
      <Path d="M162 44H198C203 44 207 47 209.5 51.5L224 79C226.5 83.5 228 88 228 93V110C228 113.3 225.3 116 222 116H162Z" fill={url(id('cab'))} />
      <Path d="M171 52H196C198.5 52 200.5 53.4 201.6 55.5L213 78H171Z" fill={url(id('glass'))} />
      <Path d="M178 52H186L176 78H171V68Z" fill="#FFFFFF" opacity={0.35} />
      <Rect x={162} y={86} width={66} height={6} fill={p.primary} />
      <Rect x={203} y={80} width={2} height={30} rx={1} fill={p.stoneDeep} opacity={0.6} />
      <Rect x={186} y={97} width={12} height={4} rx={2} fill={p.stoneDeep} />
      <Rect x={222} y={96} width={8} height={10} rx={3} fill={p.sun} />
      <Rect x={8} y={110} width={224} height={8} rx={4} fill={p.charcoal} />
      <Circle cx={56} cy={122} r={23} fill={p.charcoal} />
      <Circle cx={190} cy={122} r={23} fill={p.charcoal} />
      <Rect x={156} y={34} width={6} height={78} fill={p.charcoalSoft} />
    </G>
  );
}

export function TruckBody(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[240, 150]} {...props}>
      <TruckBodyShape p={p} id={id} />
    </Art>
  );
}

export function Truck(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[240, 150]} accessibilityLabel={props.accessibilityLabel} {...props}>
      <TruckBodyShape p={p} id={id} />
      {truckGeometry.wheels.map((w, i) => (
        <G key={i} transform={`translate(${w.cx - 20} ${w.cy - 20})`}>
          <WheelShape p={p} id={id} k={String(i)} />
        </G>
      ))}
    </Art>
  );
}

// Clock viewBox 100×100; ClockHand shares the viewBox and rotates about the centre (50, 50).
export const clockGeometry = { viewBox: [100, 100] as const, pivot: { x: 50, y: 50 } };

function ClockFaceShape({ p, id }: Shape) {
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <G>
      <Defs>
        <Lin id={id('ring')} from={p.primaryLight} to={p.primaryDeep} />
        <Lin id={id('face')} from={p.paper} to={p.cream} />
      </Defs>
      <Shadow cx={53} cy={95} rx={30} ry={3.5} color={p.shadow} opacity={0.14} />
      <Rect x={22} y={10} width={14} height={9} rx={4.5} fill={p.primaryDeep} transform="rotate(-35 29 14.5)" />
      <Rect x={64} y={10} width={14} height={9} rx={4.5} fill={p.primaryDeep} transform="rotate(35 71 14.5)" />
      <Circle cx={50} cy={50} r={40} fill={url(id('ring'))} />
      <Circle cx={50} cy={50} r={32} fill={url(id('face'))} />
      {ticks.map((a) => (
        <Rect key={a} x={a % 90 === 0 ? 48.6 : 49.1} y={21} width={a % 90 === 0 ? 2.8 : 1.8} height={a % 90 === 0 ? 7 : 4.5} rx={1} fill={a % 90 === 0 ? p.charcoal : p.stoneDeep} transform={`rotate(${a} 50 50)`} />
      ))}
      <Rect x={47.6} y={34} width={4.8} height={19} rx={2.4} fill={p.charcoal} transform="rotate(-60 50 50)" />
    </G>
  );
}

function ClockHandShape({ p }: { p: Palette }) {
  return (
    <G>
      <Rect x={48.4} y={25} width={3.2} height={30} rx={1.6} fill={p.primary} />
      <Circle cx={50} cy={50} r={4.6} fill={p.charcoal} />
      <Circle cx={50} cy={50} r={1.8} fill={p.primary} />
    </G>
  );
}

export function ClockFace(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[100, 100]} {...props}>
      <ClockFaceShape p={p} id={id} />
    </Art>
  );
}

export function ClockHand(props: IllustrationProps) {
  const { p } = useArt(props);
  return (
    <Art vb={[100, 100]} {...props}>
      <ClockHandShape p={p} />
    </Art>
  );
}

export function Clock(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[100, 100]} {...props}>
      <ClockFaceShape p={p} id={id} />
      <G transform="rotate(40 50 50)">
        <ClockHandShape p={p} />
      </G>
    </Art>
  );
}

// Three motion streaks, viewBox 80×48; place to the left of a moving object.
export function SpeedLines(props: IllustrationProps) {
  const { p } = useArt(props);
  return (
    <Art vb={[80, 48]} {...props}>
      <Rect x={22} y={6} width={58} height={6} rx={3} fill={p.primary} opacity={0.9} />
      <Rect x={0} y={21} width={68} height={6} rx={3} fill={p.primaryMuted} />
      <Rect x={34} y={36} width={46} height={6} rx={3} fill={p.primary} opacity={0.45} />
    </Art>
  );
}

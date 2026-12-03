import { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Art, Lin, url, useArt, type IllustrationProps } from './base';
import { PinShape } from './parts';
import { ScooterShape } from './splash';

export const cityMapThemes = {
  light: { land: '#F3EEE8', block: '#E7E0D8', blockTop: '#EEE8E1', road: '#FFFFFF', main: '#FFFFFF', park: '#D3EEDB', parkDeep: '#B5E2C3', water: '#CBE3F8', bank: '#E3EFF8' },
  dark: { land: '#16130F', block: '#221E1A', blockTop: '#27221E', road: '#332D28', main: '#3D3630', park: '#1B2A21', parkDeep: '#22382A', water: '#16253A', bank: '#1C2633' },
};

const V = [70, 170, 270, 350];
const H = [90, 210, 330, 450, 540];
const MAIN_V = 170;
const MAIN_H = 330;
const PARKS = new Set(['0-1', '2-3', '3-0']);
const RIVER = 'M-20 404C70 380 120 474 214 462C300 452 332 382 410 398';

// Street-following route, pickup → drop, in the 390×600 CityMap viewBox.
export const trackingRoute = 'M120 540L156 540Q170 540 170 526L170 224Q170 210 184 210L256 210Q270 210 270 196L270 104Q270 90 284 90L320 90';
export const trackingRouteLength = 629;
export const trackingPickup = { x: 120, y: 540 };
export const trackingDrop = { x: 320, y: 90 };
// 65 evenly spaced samples [x, y, angleDeg] along trackingRoute, angle 0 = heading up.
export const trackingRoutePoints: readonly (readonly [number, number, number])[] = [[120,540,90],[129.8,540,90],[139.7,540,90],[149.5,540,90],[159.3,539.8,81.7],[167.6,535.1,35.1],[170,525.8,0],[170,515.9,0],[170,506.1,0],[170,496.3,0],[170,486.5,0],[170,476.6,0],[170,466.8,0],[170,457,0],[170,447.2,0],[170,437.3,0],[170,427.5,0],[170,417.7,0],[170,407.8,0],[170,398,0],[170,388.2,0],[170,378.4,0],[170,368.5,0],[170,358.7,0],[170,348.9,0],[170,339.1,0],[170,329.2,0],[170,319.4,0],[170,309.6,0],[170,299.8,0],[170,289.9,0],[170,280.1,0],[170,270.3,0],[170,260.4,0],[170,250.6,0],[170,240.8,0],[170,231,0],[170.2,221.1,6.9],[174.5,212.6,52.7],[183.8,210,89.4],[193.6,210,90],[203.4,210,90],[213.3,210,90],[223.1,210,90],[232.9,210,90],[242.7,210,90],[252.6,210,90],[262.3,209.1,70.9],[269,202.4,19.6],[270,192.7,0],[270,182.8,0],[270,173,0],[270,163.2,0],[270,153.4,0],[270,143.5,0],[270,133.7,0],[270,123.9,0],[270,114.1,0],[270,104.2,0],[272.4,94.9,35.1],[280.7,90.2,81.7],[290.5,90,90],[300.3,90,90],[310.2,90,90],[320,90,90]];
export const cityMapViewBox = [390, 600] as const;

type MapProps = IllustrationProps & { variant?: 'light' | 'dark'; showRoute?: boolean; showPins?: boolean };

function blocks() {
  const xs = [0, ...V, 390];
  const ys = [0, ...H, 600];
  const out: { x: number; y: number; w: number; h: number; key: string; split: boolean }[] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      const g = (s: number) => (s === MAIN_V || s === MAIN_H ? 15 : 11);
      const x0 = xs[i] === 0 ? -10 : xs[i] + g(xs[i]);
      const x1 = xs[i + 1] === 390 ? 400 : xs[i + 1] - g(xs[i + 1]);
      const y0 = ys[j] === 0 ? -10 : ys[j] + g(ys[j]);
      const y1 = ys[j + 1] === 600 ? 610 : ys[j + 1] - g(ys[j + 1]);
      out.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, key: `${i}-${j}`, split: (i + j) % 2 === 0 && x1 - x0 > 60 });
    }
  }
  return out;
}

const BLOCKS = blocks();

const n = (v: number) => Math.round(v * 100) / 100;

function roundedRect(x: number, y: number, w: number, h: number, rx: number) {
  const r = Math.min(rx, w / 2, h / 2);
  return `M${n(x + r)} ${n(y)}H${n(x + w - r)}A${r} ${r} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + h - r)}A${r} ${r} 0 0 1 ${n(x + w - r)} ${n(y + h)}H${n(x + r)}A${r} ${r} 0 0 1 ${n(x)} ${n(y + h - r)}V${n(y + r)}A${r} ${r} 0 0 1 ${n(x + r)} ${n(y)}Z`;
}

const dot = (cx: number, cy: number, r: number) => `M${n(cx - r)} ${n(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

// One path per fill instead of one element per block: a tile is about a dozen native nodes, not several hundred.
function cityGeometry() {
  const park: string[] = [];
  const parkDeep: string[] = [];
  const block: string[] = [];
  const blockTop: string[] = [];
  for (const b of BLOCKS) {
    if (PARKS.has(b.key)) {
      park.push(roundedRect(b.x, b.y, b.w, b.h, 10));
      parkDeep.push(dot(b.x + b.w * 0.3, b.y + b.h * 0.35, 9), dot(b.x + b.w * 0.62, b.y + b.h * 0.6, 12), dot(b.x + b.w * 0.8, b.y + b.h * 0.28, 6));
    } else if (b.split) {
      block.push(roundedRect(b.x, b.y, b.w / 2 - 3, b.h, 7), roundedRect(b.x + b.w / 2 + 3, b.y, b.w / 2 - 3, b.h, 7));
      blockTop.push(roundedRect(b.x + 5, b.y + 5, b.w / 2 - 13, b.h * 0.42, 5));
    } else {
      block.push(roundedRect(b.x, b.y, b.w, b.h, 8));
      blockTop.push(roundedRect(b.x + 6, b.y + 6, b.w * 0.45, b.h * 0.4, 5));
    }
  }
  const streets = (list: number[], vertical: boolean, main: boolean) =>
    list
      .filter((v) => (v === (vertical ? MAIN_V : MAIN_H)) === main)
      .map((v) => (vertical ? `M${v} -10V610` : `M-10 ${v}H400`))
      .join('');
  return {
    park: park.join(''),
    parkDeep: parkDeep.join(''),
    block: block.join(''),
    blockTop: blockTop.join(''),
    roadV: streets(V, true, false),
    mainV: streets(V, true, true),
    roadH: streets(H, false, false),
    mainH: streets(H, false, true),
  };
}

const GEOMETRY = cityGeometry();

export function CityMap({ variant = 'light', showRoute = false, showPins = false, ...props }: MapProps) {
  const { p, id } = useArt(props);
  const t = cityMapThemes[variant];
  const g = GEOMETRY;
  return (
    <Art vb={[390, 600]} {...props}>
      <Rect x={0} y={0} width={390} height={600} fill={t.land} />
      <Path d={g.park} fill={t.park} />
      <Path d={g.parkDeep} fill={t.parkDeep} />
      <Path d={g.block} fill={t.block} />
      <Path d={g.blockTop} fill={t.blockTop} />
      <Path d={RIVER} stroke={t.bank} strokeWidth={50} fill="none" />
      <Path d={RIVER} stroke={t.water} strokeWidth={36} fill="none" />
      <Path d={g.roadV} stroke={t.road} strokeWidth={10} strokeLinecap="square" fill="none" />
      <Path d={g.mainV} stroke={t.main} strokeWidth={18} strokeLinecap="square" fill="none" />
      <Path d={g.roadH} stroke={t.road} strokeWidth={10} strokeLinecap="square" fill="none" />
      <Path d={g.mainH} stroke={t.main} strokeWidth={18} strokeLinecap="square" fill="none" />
      {showRoute ? (
        <G>
          <Path d={trackingRoute} stroke={p.primary} strokeOpacity={0.22} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Path d={trackingRoute} stroke={p.primary} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </G>
      ) : null}
      {showPins ? (
        <G>
          <PinShape p={p} id={id} k="a" x={trackingPickup.x} y={trackingPickup.y} s={0.7} fill={p.success} />
          <PinShape p={p} id={id} k="b" x={trackingDrop.x} y={trackingDrop.y} s={0.7} />
        </G>
      ) : null}
    </Art>
  );
}

type PinProps = IllustrationProps & { kind?: 'drop' | 'pickup' };

// Map pin, viewBox 48×64; anchor the tip (24, 62) on the map point.
export const mapPinGeometry = { viewBox: [48, 64] as const, tip: { x: 24, y: 62 } };

export function MapPin({ kind = 'drop', ...props }: PinProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[48, 64]} {...props}>
      <Ellipse cx={24} cy={61} rx={7} ry={2.5} fill={p.shadow} opacity={0.2} />
      <PinShape p={p} id={id} x={24} y={61} s={0.96} fill={kind === 'pickup' ? p.success : undefined} />
    </Art>
  );
}

// Courier marker, viewBox 48×48, pivot at the centre; rotate it to the route heading (0 = up).
export const courierMarkerGeometry = { viewBox: [48, 48] as const, pivot: { x: 24, y: 24 } };

export function CourierMarker(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[48, 48]} {...props}>
      <Circle cx={25} cy={26} r={20} fill={p.shadow} opacity={0.18} />
      <Circle cx={24} cy={24} r={20} fill={p.paper} />
      <Circle cx={24} cy={24} r={17} fill={p.primarySoft} />
      <G transform="translate(15.6 7.2) scale(0.28)">
        <ScooterShape p={p} id={id} />
      </G>
    </Art>
  );
}

type HeatProps = IllustrationProps & { color?: string; intensity?: number };

// Soft demand-zone blob, viewBox 200×200, centred at (100, 100).
export function HeatZone({ color, intensity = 1, ...props }: HeatProps) {
  const { p, id } = useArt(props);
  const c = color ?? p.primary;
  return (
    <Art vb={[200, 200]} {...props}>
      <Defs>
        <RadialGradient id={id('heat')} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={c} stopOpacity={0.55 * intensity} />
          <Stop offset="0.6" stopColor={c} stopOpacity={0.22 * intensity} />
          <Stop offset="1" stopColor={c} stopOpacity={0} />
        </RadialGradient>
        <Lin id={id('core')} from={c} to={c} />
      </Defs>
      <Path d="M100 8C146 6 190 40 192 92C194 140 160 190 104 192C52 194 10 160 8 106C6 56 48 10 100 8Z" fill={url(id('heat'))} />
      <Path d="M100 62C124 60 140 78 140 100C140 124 122 140 98 138C76 136 60 120 62 98C64 78 78 63 100 62Z" fill={url(id('core'))} opacity={0.18 * intensity} />
    </Art>
  );
}

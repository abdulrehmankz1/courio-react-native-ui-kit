import { Circle, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Lin, url } from './base';
import type { Palette } from './palette';

export type ShapeProps = { p: Palette; id: (n: string) => string; k?: string };

// Isometric parcel with its top-left corner box at (x, y); w = full width, h = side height.
export function IsoBox({ p, id, k = '', x, y, w, h, tape = true, shadow = true }: ShapeProps & { x: number; y: number; w: number; h: number; tape?: boolean; shadow?: boolean }) {
  const a = w / 2;
  const q = a / 2;
  return (
    <G transform={`translate(${x} ${y})`}>
      <Defs>
        <Lin id={id('ibT' + k)} from="#FCDDB0" to={p.kraftLight} />
        <Lin id={id('ibL' + k)} from={p.kraft} to="#DF9A55" x1={0} y1={0} x2={0} y2={1} />
        <Lin id={id('ibR' + k)} from="#D38B48" to={p.kraftDeep} x1={0} y1={0} x2={0} y2={1} />
      </Defs>
      {shadow ? <Ellipse cx={a + 4} cy={a + h + 2} rx={a * 0.95} ry={q * 0.55} fill={p.shadow} opacity={0.12} /> : null}
      <Path d={`M0 ${q}L${a} 0L${w} ${q}L${a} ${a}Z`} fill={url(id('ibT' + k))} />
      <Path d={`M0 ${q}L${a} ${a}V${a + h}L0 ${q + h}Z`} fill={url(id('ibL' + k))} />
      <Path d={`M${w} ${q}L${a} ${a}V${a + h}L${w} ${q + h}Z`} fill={url(id('ibR' + k))} />
      {tape ? (
        <G fill={p.tape}>
          <Path d={`M${a * 0.4} ${q * 0.6}L${a * 0.6} ${q * 0.4}L${a * 1.6} ${q * 1.4}L${a * 1.4} ${q * 1.6}Z`} />
          <Path d={`M${a * 1.4} ${q * 1.6}L${a * 1.6} ${q * 1.4}V${q * 1.4 + h * 0.38}L${a * 1.4} ${q * 1.6 + h * 0.38}Z`} opacity={0.85} />
        </G>
      ) : null}
    </G>
  );
}

export function PinShape({ p, id, k = '', x, y, s = 1, fill }: ShapeProps & { x: number; y: number; s?: number; fill?: string }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s}) translate(-24 -60)`}>
      <Defs>
        <Lin id={id('pin' + k)} from={p.primaryLight} to={p.primaryDeep} x1={0.2} y1={0} x2={0.8} y2={1} />
      </Defs>
      <Path d="M24 60C20 55 2 40 2 24A22 22 0 0 1 46 24C46 40 28 55 24 60Z" fill={fill ?? url(id('pin' + k))} />
      <Path d="M10 16C13 10 18 7 24 6.5" stroke={p.onPrimary} strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Circle cx={24} cy={24} r={9} fill={p.onPrimary} />
    </G>
  );
}

export function Backdrop({ p, cx, cy, r }: { p: Palette; cx: number; cy: number; r: number }) {
  return (
    <G>
      <Circle cx={cx} cy={cy} r={r} fill={p.peach} />
      <Circle cx={cx + r * 0.62} cy={cy - r * 0.7} r={r * 0.09} fill={p.peachDeep} opacity={0.8} />
      <Circle cx={cx - r * 0.9} cy={cy + r * 0.35} r={r * 0.05} fill={p.primary} opacity={0.35} />
    </G>
  );
}

export function Sparkle({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return <Path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -8C1 -2 2 -1 8 0C2 1 1 2 0 8C-1 2 -2 1 -8 0C-2 -1 -1 -2 0 -8Z" fill={fill} />;
}

export function CheckBadge({ p, x, y, r, color }: { p: Palette; x: number; y: number; r: number; color?: string }) {
  return (
    <G>
      <Circle cx={x + r * 0.08} cy={y + r * 0.12} r={r} fill={p.shadow} opacity={0.12} />
      <Circle cx={x} cy={y} r={r} fill={color ?? p.success} />
      <Path d={`M${x - r * 0.42} ${y}L${x - r * 0.1} ${y + r * 0.32}L${x + r * 0.45} ${y - r * 0.3}`} stroke="#FFFFFF" strokeWidth={r * 0.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  );
}

// Rounded device with a white screen at (x, y).
export function Phone({ p, id, k = '', x, y, w, h }: ShapeProps & { x: number; y: number; w: number; h: number }) {
  return (
    <G>
      <Defs>
        <Lin id={id('ph' + k)} from={p.charcoalSoft} to={p.charcoal} />
      </Defs>
      <Rect x={x + 6} y={y + 8} width={w} height={h} rx={w * 0.16} fill={p.shadow} opacity={0.12} />
      <Rect x={x} y={y} width={w} height={h} rx={w * 0.16} fill={url(id('ph' + k))} />
      <Rect x={x + 5} y={y + 5} width={w - 10} height={h - 10} rx={w * 0.12} fill={p.paper} />
      <Rect x={x + w / 2 - w * 0.13} y={y + 10} width={w * 0.26} height={5} rx={2.5} fill={p.charcoal} />
    </G>
  );
}

export const line = (x: number, y: number, w: number, fill: string, h = 5) => <Rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />;

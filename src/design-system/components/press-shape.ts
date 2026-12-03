import { createContext, useContext } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

export type CornerRadii = { topLeft: number; topRight: number; bottomRight: number; bottomLeft: number };
export type PressRadius = number | Partial<CornerRadii>;

type RadiusStyle = Pick<ViewStyle, 'borderTopLeftRadius' | 'borderTopRightRadius' | 'borderBottomRightRadius' | 'borderBottomLeftRadius'>;

const num = (v: unknown) => (typeof v === 'number' ? v : undefined);

// Reads the corner radii a style draws with, or undefined when it has none.
export function radiiFromStyle(style: StyleProp<ViewStyle>): CornerRadii | undefined {
  const s = StyleSheet.flatten(style) ?? {};
  const all = num(s.borderRadius);
  const corners = {
    topLeft: num(s.borderTopLeftRadius) ?? num(s.borderTopStartRadius) ?? all,
    topRight: num(s.borderTopRightRadius) ?? num(s.borderTopEndRadius) ?? all,
    bottomRight: num(s.borderBottomRightRadius) ?? num(s.borderBottomEndRadius) ?? all,
    bottomLeft: num(s.borderBottomLeftRadius) ?? num(s.borderBottomStartRadius) ?? all,
  };
  if (Object.values(corners).every((v) => v === undefined)) return undefined;
  return { topLeft: corners.topLeft ?? 0, topRight: corners.topRight ?? 0, bottomRight: corners.bottomRight ?? 0, bottomLeft: corners.bottomLeft ?? 0 };
}

export function normalizeRadius(radius: PressRadius): CornerRadii {
  if (typeof radius === 'number') return { topLeft: radius, topRight: radius, bottomRight: radius, bottomLeft: radius };
  return { topLeft: radius.topLeft ?? 0, topRight: radius.topRight ?? 0, bottomRight: radius.bottomRight ?? 0, bottomLeft: radius.bottomLeft ?? 0 };
}

// Explicit radius wins, then the content style's radii, then the outer style's.
export function resolvePressShape(radius: PressRadius | undefined, contentStyle: StyleProp<ViewStyle>, style: StyleProp<ViewStyle>): CornerRadii {
  if (radius !== undefined) return normalizeRadius(radius);
  return radiiFromStyle(contentStyle) ?? radiiFromStyle(style) ?? normalizeRadius(0);
}

export function radiusStyle(r: CornerRadii, inset = 0): RadiusStyle {
  const k = (v: number) => Math.max(0, v - inset);
  return { borderTopLeftRadius: k(r.topLeft), borderTopRightRadius: k(r.topRight), borderBottomRightRadius: k(r.bottomRight), borderBottomLeftRadius: k(r.bottomLeft) };
}

export function hasRadius(r: CornerRadii) {
  return r.topLeft > 0 || r.topRight > 0 || r.bottomRight > 0 || r.bottomLeft > 0;
}

export function borderWidthOf(style: StyleProp<ViewStyle>) {
  return num(StyleSheet.flatten(style)?.borderWidth) ?? 0;
}

// Corner radii for a row inside a rounded group: only the outer corners of the first/last rows are rounded.
export function groupCorners(r: number, first: boolean, last: boolean): CornerRadii {
  return { topLeft: first ? r : 0, topRight: first ? r : 0, bottomRight: last ? r : 0, bottomLeft: last ? r : 0 };
}

// Pads a visual smaller than the minimum touch target up to it on every side.
export function hitSlopFor(width: number, height: number, minTouch: number) {
  const x = Math.max(0, (minTouch - width) / 2);
  const y = Math.max(0, (minTouch - height) / 2);
  return { top: y, bottom: y, left: x, right: x };
}

type Slop = { top: number; bottom: number; left: number; right: number };

// Per-side maximum of two hit slops (number or insets), used to grow targets in Larger targets mode.
export function maxSlop(a: number | Partial<Slop> | null | undefined, b: Slop): Slop {
  const n = (v: number | undefined) => v ?? 0;
  const s = typeof a === 'number' ? { top: a, bottom: a, left: a, right: a } : (a ?? {});
  return { top: Math.max(n(s.top), b.top), bottom: Math.max(n(s.bottom), b.bottom), left: Math.max(n(s.left), b.left), right: Math.max(n(s.right), b.right) };
}

// Set by grouped containers (ListGroup, SettingsGroup) so each row's feedback follows its own outer corners.
export const GroupCornersContext = createContext<CornerRadii | undefined>(undefined);
export const useGroupCorners = () => useContext(GroupCornersContext);

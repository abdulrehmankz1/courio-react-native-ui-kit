export const DOCK_CLEARANCE = 12;
const FADE_RANGE = 48;

// Bottom offset (from the map container's bottom) that keeps floating controls `clearance` above a sheet.
export function dockOffset(sheetVisible: number, bottomInset: number, containerBottom: number, clearance?: number) {
  'worklet';
  // Worklet closures don't capture identifiers used in default params, so resolve the default in the body.
  const gap = clearance ?? DOCK_CLEARANCE;
  return Math.max(gap, sheetVisible + bottomInset - containerBottom + gap);
}

// 1 while the controls fit between the sheet and the top bar, fading to 0 as the sheet rises over them.
export function dockOpacity(containerHeight: number, topInset: number, offset: number, dockHeight: number) {
  'worklet';
  const room = containerHeight - topInset - offset - dockHeight;
  return Math.min(1, Math.max(0, room / FADE_RANGE));
}

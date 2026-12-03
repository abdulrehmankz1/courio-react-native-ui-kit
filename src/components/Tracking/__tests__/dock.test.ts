import { DOCK_CLEARANCE, dockOffset, dockOpacity } from '../dock';

// track/[id] on a 402×874 Dynamic Island phone: peek 292, snaps 58% and 92%, home indicator 34, map ends 28 pt under the sheet.
const SCREEN_H = 874;
const INSET = 34;
const PEEK = 292;
const MAP_BOTTOM = PEEK + INSET - 28;
const MAP_H = SCREEN_H - MAP_BOTTOM;
const TOP = 59 + 56;
const DOCK_H = 90;
const SNAPS = [PEEK, SCREEN_H * 0.58, SCREEN_H * 0.92];

describe('dockOffset', () => {
  test.each(SNAPS)('controls clear the sheet top by at least 12 pt at snap %d', (visible) => {
    const sheetTop = visible + INSET;
    const dockBottom = MAP_BOTTOM + dockOffset(visible, INSET, MAP_BOTTOM);
    expect(dockBottom).toBeGreaterThanOrEqual(sheetTop + DOCK_CLEARANCE);
  });

  test('also clears the sheet mid-drag and with large insets (Android gesture bar, tab bar)', () => {
    for (const inset of [0, 24, 48, 83]) {
      const mapBottom = PEEK + inset - 28;
      for (let visible = PEEK; visible <= SCREEN_H * 0.92; visible += 37) {
        expect(mapBottom + dockOffset(visible, inset, mapBottom)).toBeGreaterThanOrEqual(visible + inset + DOCK_CLEARANCE);
      }
    }
  });

  test('never sits below the map edge when the sheet is lower than the map', () => {
    expect(dockOffset(0, 0, 400)).toBe(DOCK_CLEARANCE);
  });

  test('a floating card (track/map) keeps the same clearance', () => {
    const cardH = 260;
    const bottom = INSET + 16;
    const mapBottom = bottom + cardH - 28;
    expect(mapBottom + dockOffset(cardH, bottom, mapBottom)).toBe(bottom + cardH + DOCK_CLEARANCE);
  });
});

describe('dockOpacity', () => {
  test('visible at peek, gone when the sheet is fully expanded', () => {
    expect(dockOpacity(MAP_H, TOP, dockOffset(PEEK, INSET, MAP_BOTTOM), DOCK_H)).toBe(1);
    expect(dockOpacity(MAP_H, TOP, dockOffset(SNAPS[2], INSET, MAP_BOTTOM), DOCK_H)).toBe(0);
  });

  test('large text (taller dock) fades earlier but stays visible at peek', () => {
    expect(dockOpacity(MAP_H, TOP, dockOffset(PEEK, INSET, MAP_BOTTOM), DOCK_H * 1.6)).toBe(1);
    const half = dockOffset(SNAPS[1], INSET, MAP_BOTTOM);
    expect(dockOpacity(MAP_H, TOP, half, DOCK_H * 1.6)).toBeLessThanOrEqual(dockOpacity(MAP_H, TOP, half, DOCK_H));
  });
});

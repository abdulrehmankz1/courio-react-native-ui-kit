import { clamp, clampOffset, clampZoom, coverScale, doubleTapZoom, followOffset, mixValue, softZoom, zoomAbout } from '../map-math';

const VIEW = { width: 390, height: 700 };
const CONTENT = { width: 390, height: 600 };

describe('coverScale', () => {
  test('fills the viewport on both axes', () => {
    const s = coverScale(VIEW, CONTENT);
    expect(CONTENT.width * s).toBeGreaterThanOrEqual(VIEW.width);
    expect(CONTENT.height * s).toBeGreaterThanOrEqual(VIEW.height);
  });

  test('is 1 before the viewport is measured', () => {
    expect(coverScale({ width: 0, height: 0 }, CONTENT)).toBe(1);
  });
});

describe('clampOffset', () => {
  test.each([1, 1.5, 2.5, 4])('never exposes the content edge at zoom %s', (zoom) => {
    const size = 700 * zoom;
    for (const raw of [-5000, -300, 0, 40, 5000]) {
      const o = clampOffset(raw, 700, size);
      expect(o).toBeLessThanOrEqual(0);
      expect(o).toBeGreaterThanOrEqual(700 - size);
    }
  });

  test('centres content that is smaller than the viewport', () => {
    expect(clampOffset(-50, 700, 500)).toBe(100);
  });
});

describe('zoom limits', () => {
  test('clampZoom holds the hard limits', () => {
    expect(clampZoom(0.2)).toBe(1);
    expect(clampZoom(9)).toBe(4);
    expect(clampZoom(2)).toBe(2);
  });

  test('softZoom allows a small overshoot and no more', () => {
    expect(softZoom(0.5)).toBeCloseTo(0.82, 5);
    expect(softZoom(9)).toBeCloseTo(4.72, 5);
    expect(softZoom(2)).toBe(2);
  });

  test('doubleTapZoom toggles between fit and a closer view', () => {
    expect(doubleTapZoom(1)).toBeCloseTo(2.4, 5);
    expect(doubleTapZoom(2.4)).toBe(1);
    expect(doubleTapZoom(1, 1, 2)).toBe(2);
  });
});

describe('zoomAbout', () => {
  test('keeps the content point under the focal point fixed', () => {
    const offset = -120;
    const focal = 215;
    const before = (focal - offset) / 1.5;
    const next = zoomAbout(offset, 1.5, 3.2, focal);
    expect((focal - next) / 3.2).toBeCloseTo(before, 8);
  });

  test('is the identity when the zoom does not change', () => {
    expect(zoomAbout(-40, 2, 2, 100)).toBeCloseTo(-40, 8);
  });

  test('zooming about the origin keeps a zero offset', () => {
    expect(zoomAbout(0, 1, 3, 0)).toBe(0);
  });
});

describe('followOffset', () => {
  const view = 390;
  const content = 390;
  const unit = 1.2;

  test('puts the target at the anchor when there is room', () => {
    const o = followOffset(200, 2, unit, view, content, 0.5);
    expect(o + 200 * unit * 2).toBeCloseTo(view * 0.5, 6);
  });

  test('clamps near the content edges at every zoom', () => {
    for (const zoom of [1.2, 2, 4]) {
      for (const target of [0, 195, 390]) {
        const o = followOffset(target, zoom, unit, view, content * unit, 0.5);
        expect(o).toBeLessThanOrEqual(0);
        expect(o).toBeGreaterThanOrEqual(view - content * unit * zoom);
      }
    }
  });
});

test('mixValue and clamp are plain interpolation helpers', () => {
  expect(mixValue(10, 20, 0.25)).toBe(12.5);
  expect(clamp(5, 1, 3)).toBe(3);
});

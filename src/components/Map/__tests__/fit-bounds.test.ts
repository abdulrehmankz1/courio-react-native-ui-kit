import { boundsOf, fitBounds, toPadding } from '../map-math';

const CONTENT = { width: 390, height: 600 };
const NONE = toPadding(0);

// Screen position of a content point under a camera.
const project = (p: { x: number; y: number }, unit: number, cam: { zoom: number; tx: number; ty: number }) => ({ x: p.x * unit * cam.zoom + cam.tx, y: p.y * unit * cam.zoom + cam.ty });

describe('boundsOf', () => {
  test('wraps every point', () => {
    expect(boundsOf([{ x: 10, y: 50 }, { x: -4, y: 8 }, { x: 30, y: 20 }])).toEqual({ minX: -4, minY: 8, maxX: 30, maxY: 50 });
  });
  test('is a zero box for no points', () => {
    expect(boundsOf([])).toEqual({ minX: 0, minY: 0, maxX: 0, maxY: 0 });
  });
});

describe('toPadding', () => {
  test('expands numbers and fills missing edges', () => {
    expect(toPadding(12)).toEqual({ top: 12, right: 12, bottom: 12, left: 12 });
    expect(toPadding({ top: 40, bottom: 200 })).toEqual({ top: 40, right: 0, bottom: 200, left: 0 });
  });
});

describe('fitBounds', () => {
  const box = { minX: 100, minY: 100, maxX: 300, maxY: 500 };

  test.each([
    ['portrait phone', { width: 402, height: 874 }],
    ['landscape tablet', { width: 1024, height: 700 }],
    ['square', { width: 500, height: 500 }],
  ])('keeps the whole box inside the padded viewport on a %s', (_, view) => {
    const unit = Math.max(view.width / CONTENT.width, view.height / CONTENT.height);
    const pad = { top: 60, right: 24, bottom: 180, left: 24 };
    const cam = fitBounds(box, view, CONTENT, unit, pad, 0.3, 4);
    const tl = project({ x: box.minX, y: box.minY }, unit, cam);
    const br = project({ x: box.maxX, y: box.maxY }, unit, cam);
    expect(tl.x).toBeGreaterThanOrEqual(pad.left - 0.5);
    expect(tl.y).toBeGreaterThanOrEqual(pad.top - 0.5);
    expect(br.x).toBeLessThanOrEqual(view.width - pad.right + 0.5);
    expect(br.y).toBeLessThanOrEqual(view.height - pad.bottom + 0.5);
  });

  test('the limiting axis fills the available space', () => {
    const view = { width: 400, height: 800 };
    const cam = fitBounds(box, view, CONTENT, 1, NONE, 0.1, 10);
    expect(cam.zoom).toBeCloseTo(2);
  });

  test('more padding means less zoom', () => {
    const view = { width: 402, height: 874 };
    const tight = fitBounds(box, view, CONTENT, 1.457, NONE, 0.3, 4);
    const roomy = fitBounds(box, view, CONTENT, 1.457, toPadding({ top: 100, bottom: 300 }), 0.3, 4);
    expect(roomy.zoom).toBeLessThan(tight.zoom);
  });

  test('respects zoom limits', () => {
    const view = { width: 402, height: 874 };
    expect(fitBounds({ minX: 0, minY: 0, maxX: 390, maxY: 600 }, view, CONTENT, 1.457, toPadding(200), 1, 4).zoom).toBe(1);
    expect(fitBounds({ minX: 10, minY: 10, maxX: 11, maxY: 11 }, view, CONTENT, 1.457, NONE, 1, 4).zoom).toBe(4);
  });

  test('a single point uses the point zoom and is centred in the padded area', () => {
    const view = { width: 400, height: 800 };
    const point = { x: 195, y: 300 };
    const cam = fitBounds(boundsOf([point]), view, CONTENT, 2, toPadding({ bottom: 200 }), 1, 4, 2);
    expect(cam.zoom).toBe(2);
    const at = project(point, 2, cam);
    expect(at.x).toBeCloseTo(200);
    expect(at.y).toBeCloseTo(300);
  });

  test('a horizontal line fits by width only', () => {
    const cam = fitBounds({ minX: 0, minY: 300, maxX: 100, maxY: 300 }, { width: 400, height: 800 }, CONTENT, 1, NONE, 0.1, 10);
    expect(cam.zoom).toBeCloseTo(4);
  });

  test('keeps the map under the whole padded area', () => {
    const view = { width: 402, height: 874 };
    const cam = fitBounds({ minX: 0, minY: 0, maxX: 20, maxY: 20 }, view, CONTENT, 1.457, NONE, 1, 4);
    expect(cam.tx).toBeLessThanOrEqual(0);
    expect(cam.ty).toBeLessThanOrEqual(0);
    const padded = toPadding({ top: 80, bottom: 300 });
    const low = fitBounds({ minX: 150, minY: 560, maxX: 200, maxY: 590 }, view, CONTENT, 1.457, padded, 1, 4);
    expect(low.ty).toBeGreaterThanOrEqual(view.height - padded.bottom - CONTENT.height * 1.457 * low.zoom - 0.5);
    expect(low.ty).toBeLessThanOrEqual(padded.top);
  });
});

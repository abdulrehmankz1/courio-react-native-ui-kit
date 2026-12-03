import { BarChart, LineChart } from '@/components/Charts';
import { buildAreaPath, buildLinePath, clamp01, niceMax, pathLength, peakIndex, plotLine } from '@/components/Charts/chart-utils';
import { fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

afterEach(resetAppState);

const DATA = [
  { label: 'Mon', value: 48 },
  { label: 'Tue', value: 73 },
  { label: 'Wed', value: 16 },
];

describe('chart utils', () => {
  test('niceMax rounds up to friendly bounds', () => {
    expect(niceMax(89)).toBe(100);
    expect(niceMax(0)).toBe(1);
    expect(niceMax(1240)).toBe(1500);
  });

  test('plots, paths and peak', () => {
    const pts = plotLine([0, 50, 100], 200, 100, 100);
    expect(pts[0]).toEqual({ x: 0, y: 100 });
    expect(pts[2]).toEqual({ x: 200, y: 0 });
    expect(buildLinePath(pts).startsWith('M0.00,100.00 C')).toBe(true);
    expect(buildAreaPath(pts, 100).endsWith('Z')).toBe(true);
    expect(pathLength(pts)).toBeGreaterThan(200);
    expect(peakIndex([3, 9, 4])).toBe(1);
  });
});

describe.each(['light', 'dark'] as const)('charts in %s', (scheme) => {
  test('BarChart exposes accessible bars and selection', async () => {
    const onSelect = jest.fn();
    await renderWithProviders(<BarChart data={DATA} accessibilityLabel="Shipments per day" formatValue={(v) => `${v} sent`} onSelect={onSelect} />, { scheme });
    await fireEvent(screen.getByTestId('chart-frame'), 'layout', { nativeEvent: { layout: { width: 300, height: 180 } } });
    const bar = await screen.findByLabelText('Wed: 16 sent');
    await fireEvent.press(bar);
    expect(onSelect).toHaveBeenCalledWith(2);
  });

  test('LineChart renders its points', async () => {
    await renderWithProviders(<LineChart data={DATA} accessibilityLabel="Earnings" />, { scheme, preset: 'forest' });
    await fireEvent(screen.getByTestId('chart-frame'), 'layout', { nativeEvent: { layout: { width: 300, height: 180 } } });
    expect(await screen.findByLabelText('Tue: 73')).toBeTruthy();
  });
});

test('clamp01 is a UI-runtime worklet that still clamps on JS', () => {
  expect(clamp01(2)).toBe(1);
  expect(clamp01(-1)).toBe(0);
  expect(clamp01(0.4)).toBe(0.4);
});

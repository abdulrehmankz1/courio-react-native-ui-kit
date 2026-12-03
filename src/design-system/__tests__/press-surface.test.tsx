import { Bell, Search } from 'lucide-react-native';
import { StyleSheet, type ViewStyle } from 'react-native';

import { Button, Card, Checkbox, Chip, IconButton, KeypadNumber, ListGroup, ListRow, PressableSurface, radius, resolvePressShape, SegmentedControl, type ButtonVariant, type IconButtonVariant } from '@/design-system';
import { act, fireEvent, renderWithProviders, resetAppState, screen, type TestEnvironment } from '@/test-utils';

type Host = { props: { style?: unknown; testID?: string }; parent: Host | null; type: unknown };

const CORNERS = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'] as const;

const flat = (node: Host) => (StyleSheet.flatten(node.props.style as ViewStyle) ?? {}) as ViewStyle;
const corners = (s: ViewStyle) => CORNERS.map((k) => Number(s[k] ?? s.borderRadius ?? 0));

// The overlay's nearest host ancestor is the pressable surface whose shape it must follow.
function surfaceOf(overlay: Host) {
  let node = overlay.parent;
  while (node && typeof node.type !== 'string') node = node.parent;
  if (!node) throw new Error('overlay has no host parent');
  return node;
}

function expectOverlayFollowsSurface(overlay: Host) {
  const surface = flat(surfaceOf(overlay));
  const inset = Number(surface.borderWidth ?? 0);
  const expected = corners(surface).map((r) => Math.max(0, r - inset));
  expect(corners(flat(overlay))).toEqual(expected);
  return expected;
}

const expectAnimated = (node: unknown) => expect(node) as unknown as { toHaveAnimatedStyle: (style: ViewStyle) => void };

const overlays = () => screen.getAllByTestId('press-overlay', { includeHiddenElements: true }) as unknown as Host[];

beforeEach(() => resetAppState());

describe('resolvePressShape', () => {
  it('prefers an explicit radius, then the content radius, then the outer radius', () => {
    expect(resolvePressShape(12, { borderRadius: 4 }, { borderRadius: 2 }).topLeft).toBe(12);
    expect(resolvePressShape(undefined, { borderRadius: 4 }, { borderRadius: 2 }).bottomRight).toBe(4);
    expect(resolvePressShape(undefined, undefined, { borderRadius: 2 }).topRight).toBe(2);
    expect(resolvePressShape(undefined, undefined, undefined)).toEqual({ topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 });
  });

  it('keeps per-corner radii', () => {
    expect(resolvePressShape(undefined, { borderRadius: 20, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }, undefined)).toEqual({ topLeft: 20, topRight: 20, bottomRight: 0, bottomLeft: 0 });
  });
});

const envs: [string, TestEnvironment][] = [
  ['light', { scheme: 'light' }],
  ['dark ocean', { scheme: 'dark', preset: 'ocean' }],
];

describe.each(envs)('pressed overlay radius (%s)', (_name, env) => {
  it.each<ButtonVariant>(['primary', 'secondary', 'outline', 'ghost', 'danger', 'social'])('Button %s is a pill', async (variant) => {
    await renderWithProviders(<Button label="Go" variant={variant} testID="btn" onPress={() => undefined} />, env);
    const r = expectOverlayFollowsSurface(screen.getByTestId('btn.overlay', { includeHiddenElements: true }) as unknown as Host);
    expect(r[0]).toBeGreaterThan(100);
  });

  it.each<IconButtonVariant>(['plain', 'tonal', 'filled', 'surface', 'outline'])('IconButton %s is a circle', async (variant) => {
    await renderWithProviders(<IconButton icon={Bell} label="Alerts" variant={variant} onPress={() => undefined} />, env);
    const [overlay] = overlays();
    const surface = flat(surfaceOf(overlay));
    expect(corners(flat(overlay))).toEqual(corners(surface).map((r) => r - Number(surface.borderWidth ?? 0)));
    expect(corners(surface)[0]).toBe(Number(surface.width) / 2);
  });

  it('Chip follows the pill', async () => {
    await renderWithProviders(<Chip label="Fragile" icon={Search} onPress={() => undefined} />, env);
    expect(expectOverlayFollowsSurface(overlays()[0])[0]).toBe(radius.pill);
  });

  it('pressable Card follows the card radius', async () => {
    await renderWithProviders(<Card onPress={() => undefined} radius="xl" accessibilityLabel="Card">{null}</Card>, env);
    expect(expectOverlayFollowsSurface(overlays()[0])[0]).toBe(radius.xl - Number(flat(surfaceOf(overlays()[0])).borderWidth ?? 0));
  });

  it('first, middle and last grouped rows round only their outer corners', async () => {
    await renderWithProviders(
      <ListGroup>
        <ListRow title="Profile" onPress={() => undefined} />
        <ListRow title="Payments" onPress={() => undefined} />
        <ListRow title="Sign out" onPress={() => undefined} />
      </ListGroup>,
      env,
    );
    const [first, middle, last] = overlays().map((o) => corners(flat(o)));
    expect(first).toEqual([radius.lg, radius.lg, 0, 0]);
    expect(middle).toEqual([0, 0, 0, 0]);
    expect(last).toEqual([0, 0, radius.lg, radius.lg]);
  });

  it('a single grouped row rounds every corner', async () => {
    await renderWithProviders(
      <ListGroup>
        <ListRow title="Only" onPress={() => undefined} />
      </ListGroup>,
      env,
    );
    expect(corners(flat(overlays()[0]))).toEqual([radius.lg, radius.lg, radius.lg, radius.lg]);
  });

  it('segments and keypad keys follow their shapes', async () => {
    await renderWithProviders(<SegmentedControl options={[{ value: 'a', label: 'Active' }, { value: 'b', label: 'Done' }]} value="a" onChange={() => undefined} />, env);
    overlays().forEach((o) => expect(expectOverlayFollowsSurface(o)[0]).toBe(radius.pill));
  });

  it('keypad keys follow their radius', async () => {
    await renderWithProviders(<KeypadNumber onKey={() => undefined} />, env);
    overlays().forEach((o) => expect(expectOverlayFollowsSurface(o)[0]).toBeGreaterThan(0));
  });

  it('checkbox row has a rounded overlay', async () => {
    await renderWithProviders(<Checkbox checked={false} onChange={() => undefined} label="Accept" />, env);
    expect(expectOverlayFollowsSurface(overlays()[0])[0]).toBe(radius.sm);
  });
});

describe('PressableSurface behaviour', () => {
  it('shows the overlay while pressed and hides it after release', async () => {
    jest.useFakeTimers();
    await renderWithProviders(<PressableSurface testID="s" accessibilityLabel="Surface" contentStyle={{ borderRadius: 14 }} onPress={() => undefined} />);
    const overlay = () => screen.getByTestId('s.overlay', { includeHiddenElements: true });
    expectAnimated(overlay()).toHaveAnimatedStyle({ opacity: 0 });
    await fireEvent(screen.getByLabelText('Surface'), 'pressIn');
    await act(() => jest.advanceTimersByTimeAsync(300));
    expectAnimated(overlay()).toHaveAnimatedStyle({ opacity: 1 });
    await fireEvent(screen.getByLabelText('Surface'), 'pressOut');
    await act(() => jest.advanceTimersByTimeAsync(400));
    expectAnimated(overlay()).toHaveAnimatedStyle({ opacity: 0 });
    jest.useRealTimers();
  });

  it('a child-shaped surface takes the explicit radius', async () => {
    await renderWithProviders(<PressableSurface testID="s" radius={{ topLeft: 20, topRight: 20 }} accessibilityLabel="Sheet header" onPress={() => undefined} />);
    expect(corners(flat(screen.getByTestId('s.overlay', { includeHiddenElements: true }) as unknown as Host))).toEqual([20, 20, 0, 0]);
  });

  it('blocks a double tap inside the guard window', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Pay now" onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Pay now' });
    await fireEvent.press(button);
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('pads small visuals up to the 44pt touch target', async () => {
    await renderWithProviders(<IconButton icon={Bell} label="Alerts" size="sm" onPress={() => undefined} />);
    const { hitSlop } = (screen.getByRole('button', { name: 'Alerts' }) as unknown as { props: { hitSlop: number | { top: number } } }).props;
    expect(36 + (typeof hitSlop === 'number' ? hitSlop : hitSlop.top) * 2).toBeGreaterThanOrEqual(44);
  });

  it('renders no overlay while disabled', async () => {
    await renderWithProviders(<Button label="Pay now" testID="btn" disabled onPress={() => undefined} />);
    expect(screen.queryByTestId('btn.overlay', { includeHiddenElements: true })).toBeNull();
  });
});

describe('PressableSurface accessibility state', () => {
  it('keeps the disabled state when a caller passes its own accessibilityState', async () => {
    await renderWithProviders(<PressableSurface accessibilityLabel="Zone" accessibilityState={{ selected: true }} disabled onPress={() => undefined} />);
    const zone = screen.getByLabelText('Zone');
    expect(zone).toBeDisabled();
    expect(zone).toBeSelected();
  });
});

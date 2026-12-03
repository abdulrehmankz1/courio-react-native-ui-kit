import fs from 'node:fs';
import path from 'node:path';
import type { ReactElement } from 'react';
import { StyleSheet, Text, type ViewStyle } from 'react-native';

import { renderRoute, renderScreen, resetAppState, screen } from '@/test-utils/router';
import { QUIET_REFRESH_OFFSET, Screen, spacing, TAB_BAR_RAISE } from '@/design-system';
import { contentGap } from '@/design-system/components/Screen';
import { safeAreaPresets } from '@/test-utils/safe-area-mock';

jest.setTimeout(240_000);

type Node = { props: { contentContainerStyle?: unknown; refreshControl?: ReactElement<Record<string, unknown>> } };

const body = () => screen.getByTestId('screen-body') as unknown as Node;
const bodyStyle = () => (StyleSheet.flatten(body().props.contentContainerStyle as ViewStyle) ?? {}) as ViewStyle;

// Every route file in the tabs group, so a new tab screen is covered automatically.
const tabRoutes = fs
  .readdirSync(path.join(__dirname, '../../app/(tabs)'))
  .filter((f) => f.endsWith('.tsx') && !f.startsWith('_'))
  .map((f) => `/${f.replace(/\.tsx$/, '')}`);

afterEach(resetAppState);

describe('bottom clearance', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    resetAppState();
    jest.useRealTimers();
  });

  test('finds the tab routes', () => {
    expect(tabRoutes).toEqual(expect.arrayContaining(['/home', '/orders', '/wallet', '/profile']));
  });

  test.each(tabRoutes.flatMap((r) => Object.entries(safeAreaPresets).map(([name, m]) => [r, name, m] as const)))('%s on %s: last content clears the tab bar and Send button', async (route, _, metrics) => {
    await renderRoute(route, { metrics });
    const tabBar = 58 + Math.max(metrics.insets.bottom, 8);
    expect(bodyStyle().paddingBottom).toBeGreaterThanOrEqual(tabBar + TAB_BAR_RAISE + spacing.lg);
  });

  test('a caller paddingBottom only sets the end gap; the inset is still added', async () => {
    const metrics = safeAreaPresets.androidThreeButton;
    await renderScreen(
      <Screen contentStyle={{ paddingBottom: spacing.giant }}>
        <Text>Body</Text>
      </Screen>,
      { metrics },
    );
    expect(bodyStyle().paddingBottom).toBe(spacing.giant + metrics.insets.bottom);
  });
});

describe('pull to refresh', () => {
  test('Screen with onRefresh shows the truck and a native control with no visible indicator', async () => {
    await renderScreen(
      <Screen onRefresh={() => undefined} refreshing refreshLabel="Refreshing orders">
        <Text>Body</Text>
      </Screen>,
    );
    expect(screen.getByTestId('refresh-truck')).toBeOnTheScreen();
    expect(screen.getByLabelText('Refreshing orders')).toBeOnTheScreen();
    const control = body().props.refreshControl;
    expect(control).toBeDefined();
    const props = control?.props ?? {};
    const transparent = (c: unknown) => typeof c === 'string' && /^#[0-9a-f]{6}00$/i.test(c);
    expect(transparent(props.tintColor)).toBe(true);
    expect(transparent(props.progressBackgroundColor)).toBe(true);
    expect((props.colors as unknown[]).every(transparent)).toBe(true);
  });

  test('Android parks the native spinner off screen', () => {
    expect(QUIET_REFRESH_OFFSET).toBeLessThan(-500);
  });

  test('Screen without onRefresh has no truck', async () => {
    await renderScreen(
      <Screen>
        <Text>Body</Text>
      </Screen>,
    );
    expect(screen.queryByTestId('refresh-truck')).toBeNull();
  });
});

describe('refresh truck layout', () => {
  const truckStyle = () => StyleSheet.flatten((screen.getByTestId('refresh-truck') as unknown as { props: { style: unknown } }).props.style as ViewStyle) ?? {};

  test('the collapsed strip takes no space: no height and exactly the gap it sits in', async () => {
    await renderScreen(
      <Screen header={{ title: 'Saved places', variant: 'large', back: true }} onRefresh={() => undefined}>
        <Text>Your places</Text>
      </Screen>,
    );
    expect(truckStyle()).toMatchObject({ height: 0, opacity: 0, marginBottom: -spacing.lg, overflow: 'hidden' });
  });

  test('a caller gap is the one cancelled, so the large title never shifts at rest', async () => {
    await renderScreen(
      <Screen header={{ title: 'Saved places', variant: 'large', back: true }} gap="xl" contentStyle={{ gap: spacing.xs }} onRefresh={() => undefined}>
        <Text>Your places</Text>
      </Screen>,
    );
    expect(truckStyle().marginBottom).toBe(-spacing.xs);
    expect(contentGap({ rowGap: 3, gap: 9 }, 5)).toBe(3);
    expect(contentGap({}, 5)).toBe(5);
  });

  test('the truck row is pinned to the strip bottom so an opening strip never shows a sliced middle', async () => {
    await renderScreen(
      <Screen header={{ title: 'Saved places', variant: 'large', back: true }} onRefresh={() => undefined} refreshing>
        <Text>Your places</Text>
      </Screen>,
    );
    expect(truckStyle().justifyContent).toBe('flex-end');
    const strip = screen.getByTestId('refresh-truck');
    const siblings = strip.parent?.children ?? [];
    expect(siblings[0]).toBe(strip);
  });
});

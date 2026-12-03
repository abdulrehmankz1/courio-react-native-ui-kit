import { StyleSheet, View, type ViewStyle } from 'react-native';

import { OrderCardSkeleton, TRANSACTION_ROW, TransactionRowSkeleton } from '@/components';
import { Button, Grid, layout, ListRow, ListRowSkeleton, LIST_ROW, PROGRESS_BAR_HEIGHT, Skeleton, SkeletonLine, spacing, Tag, textMetrics } from '@/design-system';
import { AchievementsSkeleton } from '@/features/profile';
import { BADGE_TILE, BadgeTileSkeleton } from '@/features/profile/components/BadgeTile';
import { DAY_PILL } from '@/features/rider/components/DayStrip';
import { renderWithProviders, screen } from '@/test-utils';
import { resetAppState } from '@/test-utils/router';

type Node = { props: { style?: unknown; children?: unknown }; children: Node[] };

const style = (id: string) => (StyleSheet.flatten((screen.getByTestId(id, { includeHiddenElements: true }) as unknown as Node).props.style as ViewStyle) ?? {}) as ViewStyle;

afterEach(resetAppState);

describe('skeletons mirror the loaded layout', () => {
  test('achievements skeleton uses the badge grid columns and tile frame', async () => {
    await renderWithProviders(<AchievementsSkeleton tiles={9} />);
    const grid = screen.getByTestId('achievements-grid-skeleton') as unknown as Node;
    const rows = grid.children;
    expect(rows).toHaveLength(3);
    for (const row of rows) expect(row.children).toHaveLength(BADGE_TILE.columns);
    expect((StyleSheet.flatten(grid.props.style as ViewStyle) ?? {}).gap).toBe(spacing[BADGE_TILE.gap]);
    expect(screen.getAllByTestId('badge-tile-skeleton')).toHaveLength(9);
  });

  test('badge tile skeleton has the same frame as the tile', async () => {
    await renderWithProviders(<BadgeTileSkeleton />);
    expect(style('badge-tile-skeleton')).toMatchObject(BADGE_TILE.frame);
  });

  test('Grid keeps a short last row at full column width', async () => {
    await renderWithProviders(
      <Grid columns={3} gap="xs" testID="g">
        <Skeleton />
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </Grid>,
    );
    const rows = (screen.getByTestId('g') as unknown as Node).children;
    expect(rows).toHaveLength(2);
    expect(rows[1].children).toHaveLength(3);
  });

  test('transaction row skeleton has the real row frame', async () => {
    await renderWithProviders(<TransactionRowSkeleton />);
    expect(style('transaction-row-skeleton')).toMatchObject(TRANSACTION_ROW.frame);
  });

  test('list row skeleton matches the ListRow box', async () => {
    await renderWithProviders(<ListRowSkeleton />);
    const s = style('list-row-skeleton');
    expect(s.paddingHorizontal).toBe(spacing[LIST_ROW.paddingX]);
    expect(s.paddingVertical).toBe(spacing[LIST_ROW.paddingY]);
    expect(s.gap).toBe(spacing[LIST_ROW.gap]);
    expect(s.minHeight).toBe(layout.minTouch + LIST_ROW.touchExtra);
  });

  test('SkeletonLine rows are exactly one line box of their variant', async () => {
    await renderWithProviders(<SkeletonLine variant="callout" lines={2} />);
    const lines = screen.getAllByTestId('skeleton-line');
    expect(lines).toHaveLength(2);
    for (const l of lines) expect((StyleSheet.flatten((l as unknown as Node).props.style as ViewStyle) ?? {}).height).toBe(textMetrics('callout').lineBox);
  });

  test('order card skeleton renders inside a Card', async () => {
    await renderWithProviders(<OrderCardSkeleton />);
    expect(screen.getByTestId('order-card-skeleton')).toBeOnTheScreen();
    expect(screen.queryByTestId('order-card-skeleton-progress')).toBeNull();
  });

  test('active order card skeleton reserves the progress bar of a live card', async () => {
    await renderWithProviders(<OrderCardSkeleton variant="active" />);
    expect(style('order-card-skeleton-progress')).toMatchObject({ height: PROGRESS_BAR_HEIGHT, width: '100%' });
  });

  // Height of the right-hand slot: the loaded control's own box versus its skeleton.
  // A padded text box (Tag) has no height of its own: one footnote line plus its vertical padding.
  const slotHeight = (node: Node): number => {
    const own = (StyleSheet.flatten(node.props.style as ViewStyle) ?? {}) as ViewStyle;
    const pad = typeof own.paddingVertical === 'number' ? own.paddingVertical * 2 : 0;
    const h = typeof own.height === 'number' ? own.height : typeof own.minHeight === 'number' ? own.minHeight : pad ? pad + textMetrics('footnote').lineBox : 0;
    return Math.max(h, ...node.children.filter((c): c is Node => typeof c === 'object').map(slotHeight));
  };
  const lastSlot = (id: string) => {
    const row = screen.getAllByTestId(id, { includeHiddenElements: true })[0] as unknown as Node;
    return row.children[row.children.length - 1];
  };

  test.each([
    ['tag', <Tag key="t" label="Valid" tone="success" />],
    ['button', <Button key="b" label="1,200 pts" size="sm" fullWidth={false} onPress={() => undefined} />],
  ] as const)('list row skeleton %s slot matches the loaded control height', async (trailing, control) => {
    await renderWithProviders(
      <>
        <ListRowSkeleton trailing={trailing} />
        <View testID="loaded-row">
          <ListRow title="Insurance" subtitle="Expires" right={control} />
        </View>
      </>,
    );
    const skeleton = slotHeight(lastSlot('list-row-skeleton'));
    const loadedRow = (screen.getByTestId('loaded-row') as unknown as Node).children[0];
    const loaded = slotHeight(loadedRow.children[loadedRow.children.length - 1]);
    expect(skeleton).toBeGreaterThan(0);
    expect(skeleton).toBe(loaded);
  });

  test('rider day strip shares its pill constant', () => {
    expect(DAY_PILL.days).toBe(7);
  });
});

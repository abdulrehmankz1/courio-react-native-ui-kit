import { DeviceEventEmitter, Dimensions, StyleSheet, Text, type ViewStyle } from 'react-native';
import type { Metrics } from 'react-native-safe-area-context';

import { BottomSheet, Button, Screen, spacing, TAB_BAR_RAISE, useScreenInsets } from '@/design-system';
import { act, renderWithProviders, safeAreaPresets } from '@/test-utils';
import { renderRoute, renderScreen, resetAppState, screen } from '@/test-utils/router';

jest.setTimeout(240_000);

type Node = { props: { style?: unknown; contentContainerStyle?: unknown }; parent: Node | null };

const flat = (node: Node, key: 'style' | 'contentContainerStyle' = 'style') => (StyleSheet.flatten(node.props[key] as ViewStyle) ?? {}) as ViewStyle;
const body = () => {
  const node = screen.getByTestId('screen-body') as unknown as Node;
  return node.props.contentContainerStyle ? flat(node, 'contentContainerStyle') : flat(node);
};
const headerTop = (title: string) => {
  for (let n: Node | null = screen.getByRole('header', { name: title }) as unknown as Node; n; n = n.parent) {
    const top = flat(n).paddingTop;
    if (typeof top === 'number') return top;
  }
  return undefined;
};
const footerBottom = (bottom: number) => Math.max(bottom, spacing.md) + (bottom > 0 ? spacing.xs : 0);
const presets = Object.entries(safeAreaPresets) as [string, Metrics][];

afterEach(resetAppState);

describe('useScreenInsets', () => {
  function Probe() {
    const i = useScreenInsets();
    return <Text testID="probe">{`${i.top}/${i.bottom}/${i.keyboard}`}</Text>;
  }

  test.each(presets)('%s reports the device insets', async (_, metrics) => {
    await renderWithProviders(<Probe />, { metrics });
    expect(screen.getByTestId('probe')).toHaveTextContent(`${metrics.insets.top}/${metrics.insets.bottom}/false`);
  });

  test('drops the bottom inset while the keyboard is open', async () => {
    await renderWithProviders(<Probe />, { metrics: safeAreaPresets.iPhone17Pro });
    await act(async () => {
      DeviceEventEmitter.emit('keyboardWillShow', { endCoordinates: { height: 336, screenY: 538, screenX: 0, width: 402 } });
    });
    expect(screen.getByTestId('probe')).toHaveTextContent('62/0/true');
    await act(async () => {
      DeviceEventEmitter.emit('keyboardWillHide', { endCoordinates: { height: 0, screenY: 874, screenX: 0, width: 402 } });
    });
    expect(screen.getByTestId('probe')).toHaveTextContent('62/34/false');
  });
});

describe.each(presets)('%s', (_, metrics) => {
  const { top, bottom } = metrics.insets;

  test('Screen without a header pads content below the status bar and above the home indicator', async () => {
    await renderScreen(
      <Screen header={false}>
        <Text>Body</Text>
      </Screen>,
      { metrics },
    );
    expect(body().paddingTop).toBe(top);
    expect(body().paddingBottom).toBe(bottom + spacing.xxl);
  });

  test('Header clears the cutout and the sticky footer clears the nav bar', async () => {
    await renderScreen(
      <Screen header={{ title: 'Top up wallet' }} footer={<Button label="Add money" onPress={() => undefined} />}>
        <Text>Body</Text>
      </Screen>,
      { metrics },
    );
    expect(headerTop('Top up wallet')).toBe(top);
    expect(flat(screen.getByTestId('sticky-footer') as unknown as Node).paddingBottom).toBe(footerBottom(bottom));
  });

  test('a full-height BottomSheet stops below the status bar', async () => {
    await renderWithProviders(
      <BottomSheet visible modal={false} snapPoints={['100%']} accessibilityLabel="Sheet">
        <Text>Sheet body</Text>
      </BottomSheet>,
      { metrics },
    );
    const sheet = flat(screen.getByLabelText('Sheet') as unknown as Node);
    expect(sheet.paddingBottom).toBe(bottom);
    expect(Dimensions.get('window').height - Number(sheet.height)).toBeGreaterThanOrEqual(top);
  });
});

describe('keyboard open', () => {
  test('the sticky footer does not add the home indicator on top of the keyboard', async () => {
    await renderScreen(<Screen header={{ title: 'Chat' }} footer={<Button label="Send" onPress={() => undefined} />} />, { metrics: safeAreaPresets.iPhone17Pro });
    await act(async () => {
      DeviceEventEmitter.emit('keyboardWillShow', { endCoordinates: { height: 336, screenY: 538, screenX: 0, width: 402 } });
    });
    expect(flat(screen.getByTestId('sticky-footer') as unknown as Node).paddingBottom).toBe(spacing.md);
  });
});

describe('routes', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test.each(presets)('%s: /home content ends above the tab bar', async (_, metrics) => {
    await renderRoute('/home', { metrics });
    const tabBar = 58 + Math.max(metrics.insets.bottom, 8);
    expect(body().paddingTop).toBe(metrics.insets.top);
    expect(body().paddingBottom).toBe(tabBar + TAB_BAR_RAISE + spacing.xxl);
  });

  test.each(presets)('%s: /wallet/topup header and CTA clear the insets', async (_, metrics) => {
    await renderRoute('/wallet/topup', { metrics });
    expect(headerTop('Top up wallet')).toBe(metrics.insets.top);
    expect(flat(screen.getByTestId('sticky-footer') as unknown as Node).paddingBottom).toBe(footerBottom(metrics.insets.bottom));
  });
});

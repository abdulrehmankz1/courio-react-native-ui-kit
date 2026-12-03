import type { ReactElement } from 'react';
import type { ViewStyle } from 'react-native';

import { RangeSlider } from '@/components';
import { DirectionProvider, SegmentedControl } from '@/design-system';
import { OnlineToggle } from '@/features/rider/components/OnlineToggle';
import { act, fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

const options = [
  { value: 'a', label: 'One' },
  { value: 'b', label: 'Two' },
  { value: 'c', label: 'Three' },
] as const;

const expectAnimated = (node: unknown) => expect(node) as unknown as { toHaveAnimatedStyle: (style: ViewStyle) => void };
const hidden = { includeHiddenElements: true };
const layout = (testID: string, width: number) => fireEvent(screen.getByTestId(testID, hidden), 'layout', { nativeEvent: { layout: { width, height: 44, x: 0, y: 0 } } });
const settle = () => act(() => jest.advanceTimersByTimeAsync(2000));
const inDirection = (dir: 'ltr' | 'rtl', ui: ReactElement) => renderWithProviders(<DirectionProvider value={dir}>{ui}</DirectionProvider>);

beforeEach(() => {
  resetAppState();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

describe.each([
  ['ltr', 1],
  ['rtl', -1],
] as const)('indicator travel in %s', (dir, sign) => {
  it('SegmentedControl moves with the reading direction', async () => {
    await inDirection(dir, <SegmentedControl options={options} value="c" onChange={() => undefined} accessibilityLabel="Size" />);
    await layout('segmented-tabs', 308);
    await settle();
    expectAnimated(screen.getByTestId('segmented-indicator', hidden)).toHaveAnimatedStyle({ transform: [{ translateX: 200 * sign }] });
  });

  it('OnlineToggle thumb moves with the reading direction', async () => {
    await inDirection(dir, <OnlineToggle online onChange={() => undefined} />);
    await settle();
    expectAnimated(screen.getByTestId('online-thumb', hidden)).toHaveAnimatedStyle({ transform: [{ translateX: 36 * sign }] });
  });

  it('RangeSlider thumb moves with the reading direction', async () => {
    await inDirection(dir, <RangeSlider label="Distance" value={10} min={0} max={10} onChange={() => undefined} />);
    await layout('range-track', 300);
    await settle();
    expectAnimated(screen.getByTestId('range-thumb', hidden)).toHaveAnimatedStyle({ transform: [{ translateX: 272 * sign }, { scale: 1 }] });
  });
});

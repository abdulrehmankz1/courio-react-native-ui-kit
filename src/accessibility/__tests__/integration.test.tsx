import { useState } from 'react';
import { AccessibilityInfo, Text as RNText } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { announce, resetAnnouncer, useVisualAlerts, visualAlert } from '@/accessibility';
import { InteractiveMap, LiveMap, liveMapSummary, ZoneMap, CountdownRing } from '@/components';
import { SwipeToDismiss } from '@/features/discovery/components/SwipeToDismiss';
import { PinMap, pinPositionText, PIN_NUDGE, type MapPoint } from '@/features/discovery/components/PinMap';
import { zoneMapSummary } from '@/features/rider/logic';
import { AmountEntry } from '@/features/wallet/components/AmountEntry';
import { useAmountEntry } from '@/features/wallet/use-amount-entry';
import { haptic, useLoop } from '@/motion';
import { zones } from '@/services/fixtures/rider';
import { usePreferencesStore } from '@/store';
import { act, fireEvent, renderHook, renderWithProviders, resetAppState, screen } from '@/test-utils';

const announceMock = AccessibilityInfo.announceForAccessibilityWithOptions as jest.Mock;
const spoken = () => announceMock.mock.calls.map((c) => c[0] as string);
const LAYOUT = { nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 600 } } };
const SR_ON = { screenReaderMode: 'on' } as const;
const SR_OFF = { screenReaderMode: 'off' } as const;

beforeEach(() => announceMock.mockClear());
afterEach(resetAppState);

describe('InteractiveMap', () => {
  const Map = ({ onFollowChange }: { onFollowChange?: (f: boolean) => void }) => {
    const target = useSharedValue({ x: 100, y: 100 });
    return (
      <InteractiveMap content={{ width: 400, height: 600 }} target={target} onFollowChange={onFollowChange} summary="Sam is 600 metres away" testID="map">
        <RNText>Pin</RNText>
      </InteractiveMap>
    );
  };

  test('screen reader off: no summary, the canvas stays in the tree', async () => {
    await renderWithProviders(<Map />, { a11y: SR_OFF });
    await fireEvent(screen.getByTestId('map'), 'layout', LAYOUT);
    expect(screen.queryByTestId('map-summary')).toBeNull();
    expect(screen.getByText('Pin')).toBeTruthy();
  });

  test('screen reader on: canvas hidden, summary with zoom and recenter actions', async () => {
    const onFollowChange = jest.fn();
    await renderWithProviders(<Map onFollowChange={onFollowChange} />, { a11y: SR_ON });
    await fireEvent(screen.getByTestId('map'), 'layout', LAYOUT);
    const summary = screen.getByTestId('map-summary');
    expect(summary.props.accessibilityLabel).toBe('Map. Sam is 600 metres away');
    expect(summary.props.accessibilityActions.map((a: { name: string }) => a.name)).toEqual(['activate', 'zoomIn', 'center']);
    expect(screen.queryByText('Pin')).toBeNull();
    expect(screen.getByText('Pin', { includeHiddenElements: true })).toBeTruthy();
    await fireEvent(summary, 'accessibilityAction', { nativeEvent: { actionName: 'center' } });
    expect(onFollowChange).toHaveBeenCalledWith(true);
    expect(spoken()).toContain('Sam is 600 metres away');
  });

  test('tap alternatives alone also switches to the summary', async () => {
    await renderWithProviders(<Map />, { a11y: { ...SR_OFF, tapAlternatives: true } });
    await fireEvent(screen.getByTestId('map'), 'layout', LAYOUT);
    expect(screen.getByTestId('map-summary')).toBeTruthy();
  });
});

describe('LiveMap summary', () => {
  test('speaks the courier, distance left, heading, landmark and ETA', () => {
    const s = liveMapSummary('Marco', { current: 0.5, etaMinutes: 8, arrived: false, legKm: 4 });
    expect(s.subject).toBe('Marco');
    expect(s.toLabel).toBe('the drop-off');
    expect(s.metersPerUnit).toBeGreaterThan(0);
    expect(s.landmarks?.length).toBeGreaterThan(0);
  });

  const Harness = () => {
    const progress = useSharedValue(0.5);
    return <LiveMap progress={progress} pickupLabel="72 Greene St" dropLabel="214 Bedford Ave" courier={{ name: 'Marco', vehicle: 'Scooter', detail: '8 min' }} snapshot={{ current: 0.5, etaMinutes: 8, arrived: false, legKm: 4 }} />;
  };

  test('screen reader on: the summary uses the route distance left', async () => {
    await renderWithProviders(<Harness />, { a11y: SR_ON });
    await fireEvent(screen.getByTestId('live-map'), 'layout', LAYOUT);
    const label: string = screen.getByTestId('live-map-summary').props.accessibilityLabel;
    expect(label).toMatch(/^Map\. Marco is 2 kilometres away, [a-z-]+ of the drop-off/);
    expect(label).toContain('Arriving in about 8 minutes.');
  });

  test('screen reader off: no summary', async () => {
    await renderWithProviders(<Harness />, { a11y: SR_OFF });
    await fireEvent(screen.getByTestId('live-map'), 'layout', LAYOUT);
    expect(screen.queryByTestId('live-map-summary')).toBeNull();
  });
});

describe('ZoneMap', () => {
  test('summary names the hottest zone', () => {
    expect(zoneMapSummary(zones)).toMatch(/^Demand map, \d+ zones\. Hottest is .+ times fares, .+ from you, \d+ open requests\.$/);
    expect(zoneMapSummary([])).toBe('Demand map. No zones yet.');
  });

  test('screen reader on: zone chips replace the hidden pins', async () => {
    const onSelect = jest.fn();
    await renderWithProviders(<ZoneMap zones={zones} onSelect={onSelect} summary="Demand map" />, { a11y: SR_ON });
    const first = zones[0];
    await fireEvent.press(screen.getByRole('button', { name: new RegExp(`^${first.name}, `) }));
    expect(onSelect).toHaveBeenCalledWith(first.id);
  });

  test('screen reader off: no zone chips', async () => {
    await renderWithProviders(<ZoneMap zones={zones} onSelect={jest.fn()} />, { a11y: SR_OFF });
    expect(screen.queryByLabelText('Demand zones')).toBeNull();
  });
});

describe('PinMap', () => {
  const Harness = ({ onChange }: { onChange: (p: MapPoint) => void }) => {
    const [value, setValue] = useState<MapPoint>({ x: 200, y: 200 });
    return (
      <PinMap
        value={value}
        onChange={(p) => {
          setValue(p);
          onChange(p);
        }}
      />
    );
  };

  test('position text', () => {
    expect(pinPositionText({ x: 0, y: 0 }, { x: 0, y: 0 })).toBe('On the address');
    expect(pinPositionText({ x: 10, y: 10 }, { x: 20, y: 0 })).toBe('North-east of the address');
  });

  test('screen reader actions move the pin', async () => {
    const onChange = jest.fn();
    await renderWithProviders(<Harness onChange={onChange} />, { a11y: SR_OFF });
    const pin = screen.getByRole('adjustable');
    await fireEvent(pin, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(onChange).toHaveBeenLastCalledWith({ x: 200, y: 200 - PIN_NUDGE });
    await fireEvent(pin, 'accessibilityAction', { nativeEvent: { actionName: 'east' } });
    expect(onChange).toHaveBeenLastCalledWith({ x: 200 + PIN_NUDGE, y: 200 - PIN_NUDGE });
    expect(screen.getByRole('adjustable').props.accessibilityValue).toEqual({ text: 'North-east of the address' });
    expect(screen.queryByRole('button', { name: 'Move pin west' })).toBeNull();
  });

  test('screen reader on: arrow buttons appear', async () => {
    const onChange = jest.fn();
    await renderWithProviders(<Harness onChange={onChange} />, { a11y: SR_ON });
    await fireEvent.press(screen.getByRole('button', { name: 'Move pin west' }));
    expect(onChange).toHaveBeenLastCalledWith({ x: 200 - PIN_NUDGE, y: 200 });
  });
});

describe('SwipeToDismiss', () => {
  test.each([
    [SR_ON, true],
    [SR_OFF, false],
  ] as const)('remove button with %o: %s', async (a11y, shown) => {
    const onDismiss = jest.fn();
    await renderWithProviders(
      <SwipeToDismiss onDismiss={onDismiss} label="Remove">
        <RNText>Row</RNText>
      </SwipeToDismiss>,
      { a11y },
    );
    const button = screen.queryByRole('button', { name: 'Remove' });
    expect(!!button).toBe(shown);
    if (button) {
      await fireEvent.press(button);
      expect(onDismiss).toHaveBeenCalled();
    }
  });
});

describe('useLoop', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const runFor = async (ms: number) => {
    await act(async () => {
      await jest.advanceTimersByTimeAsync(ms);
    });
  };

  test('runs when decorative motion is allowed', async () => {
    usePreferencesStore.setState({ motion: 'full', simpleMode: false });
    const { result } = await renderHook(() => useLoop({ duration: 1000 }));
    await runFor(400);
    expect(result.current.get()).toBeGreaterThan(0);
  });

  test('stops under Simple mode even with motion forced to full', async () => {
    usePreferencesStore.setState({ motion: 'full', simpleMode: true });
    const { result } = await renderHook(() => useLoop({ duration: 1000 }));
    await runFor(400);
    expect(result.current.get()).toBe(0);
  });
});

describe('haptic visual stand-in', () => {
  test('success / warning / error flash under Visual alerts', () => {
    usePreferencesStore.setState({ visualAlerts: true });
    haptic('error');
    expect(useVisualAlerts.getState().current).toMatchObject({ title: 'Something went wrong', tone: 'danger', mode: 'flash' });
  });

  test('selection haptics and Visual alerts off do nothing', () => {
    usePreferencesStore.setState({ visualAlerts: true });
    haptic('selection');
    expect(useVisualAlerts.getState().current).toBeNull();
    usePreferencesStore.setState({ visualAlerts: false });
    haptic('success');
    expect(useVisualAlerts.getState().current).toBeNull();
  });

  test('never replaces a caption a sound already raised', () => {
    usePreferencesStore.setState({ visualAlerts: true });
    visualAlert('Parcel delivered', { tone: 'success' });
    haptic('success');
    expect(useVisualAlerts.getState().current?.title).toBe('Parcel delivered');
  });
});

describe('CountdownRing', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('announces once when it turns urgent', async () => {
    await renderWithProviders(<CountdownRing seconds={8} />);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(7000);
    });
    const urgent = spoken().filter((m) => /seconds left$/.test(m));
    expect(urgent).toEqual(['5 seconds left']);
  });
});

describe('AmountEntry', () => {
  const Harness = () => {
    const entry = useAmountEntry({ min: 10, max: 100 });
    return <AmountEntry entry={entry} />;
  };

  test('screen reader on: each key speaks the running amount; limits are alerts', async () => {
    await renderWithProviders(<Harness />, { a11y: SR_ON });
    await fireEvent.press(screen.getByRole('button', { name: '5' }));
    await fireEvent.press(screen.getByRole('button', { name: '0' }));
    expect(spoken()).toEqual(expect.arrayContaining(['Amount $5', 'Amount $50']));
    await fireEvent.press(screen.getByRole('button', { name: '0' }));
    expect(screen.getByRole('alert').props.children).toMatch(/^The most you can enter is/);
    expect(screen.getByRole('button', { name: 'Delete' }).props.accessibilityHint).toBe('Removes the last digit');
  });

  test('screen reader off: no running announcements', async () => {
    await renderWithProviders(<Harness />, { a11y: SR_OFF });
    await fireEvent.press(screen.getByRole('button', { name: '5' }));
    expect(spoken()).not.toContain('Amount $5');
  });
});

describe('announce dedupe option', () => {
  test('running values can opt out of dedupe', () => {
    resetAnnouncer();
    announce('Amount $5', { dedupe: false });
    expect(announce('Amount $50')).toBe(false);
    expect(announce('Amount $50', { dedupe: false })).toBe(true);
  });
});

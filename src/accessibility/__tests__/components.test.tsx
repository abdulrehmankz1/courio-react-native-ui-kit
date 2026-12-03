import { StyleSheet } from 'react-native';

import { ConfirmAction, LiveAnnouncer, MapSummary, announce, mapActions, visualAlert } from '@/accessibility';
import { Button, buildTheme, contrastRatio, HC_TEXT, HC_UI, Tag, Text, themePresets, withContrast } from '@/design-system';
import { usePreferencesStore } from '@/store';
import { act, fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

describe('ConfirmAction', () => {
  it('renders the swipe control by default', async () => {
    await renderWithProviders(<ConfirmAction label="Swipe to pay" onConfirm={jest.fn()} testID="pay" />);
    expect(screen.getByRole('button', { name: 'Swipe to pay' }).props.accessibilityHint).toBe('Swipe right to confirm. With a screen reader, double tap');
  });

  it('becomes one plain button under tap alternatives and confirms once', async () => {
    const onConfirm = jest.fn();
    await renderWithProviders(<ConfirmAction label="Pay $24" confirmedLabel="Payment confirmed" onConfirm={onConfirm} accessibilityHint="Pays 24 dollars" />, { a11y: { tapAlternatives: true } });
    const button = screen.getByRole('button', { name: 'Pay $24' });
    expect(button.props.accessibilityHint).toBe('Pays 24 dollars');
    await fireEvent.press(button);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Payment confirmed' })).toBeTruthy();
  });

  it('replaces hold-to-confirm with a danger button when a screen reader is on', async () => {
    const onConfirm = jest.fn();
    await renderWithProviders(<ConfirmAction gesture="hold" tone="danger" label="Delete account" onConfirm={onConfirm} />, { a11y: { screenReaderMode: 'on' } });
    expect(screen.getByRole('button', { name: 'Delete account' }).props.accessibilityHint).toBe('Double tap to confirm');
    await fireEvent.press(screen.getByRole('button', { name: 'Delete account' }));
    expect(onConfirm).toHaveBeenCalled();
  });
});

describe('MapSummary', () => {
  const summary = { subject: 'Sam', from: { x: 0, y: 60 }, to: { x: 0, y: 0 }, metersPerUnit: 10, etaMinutes: 3 };

  it('exposes the map as one summary element with zoom and centre actions', async () => {
    const onZoomIn = jest.fn();
    const onZoomOut = jest.fn();
    const onCenter = jest.fn();
    await renderWithProviders(<MapSummary testID="map" summary={summary} onZoomIn={onZoomIn} onZoomOut={onZoomOut} onCenter={onCenter} />);
    const el = screen.getByTestId('map');
    expect(el.props.accessibilityLabel).toBe('Map. Sam is 600 metres away, south of you. Arriving in about 3 minutes.');
    expect(el.props.accessibilityActions.map((a: { name: string }) => a.name)).toEqual(['activate', 'zoomIn', 'zoomOut', 'center']);
    await fireEvent(el, 'accessibilityAction', { nativeEvent: { actionName: 'zoomIn' } });
    await fireEvent(el, 'accessibilityAction', { nativeEvent: { actionName: 'zoomOut' } });
    await fireEvent(el, 'accessibilityAction', { nativeEvent: { actionName: 'center' } });
    expect([onZoomIn, onZoomOut, onCenter].every((f) => f.mock.calls.length === 1)).toBe(true);
  });

  it('renders a visible card with real buttons', async () => {
    const onCenter = jest.fn();
    await renderWithProviders(<MapSummary variant="card" summary="Sam has arrived." onCenter={onCenter} centerLabel="Centre on Sam" />);
    expect(screen.getByText('Sam has arrived.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Centre on Sam' }));
    expect(onCenter).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Zoom in' })).toBeNull();
  });

  it('lists only the actions that have handlers', () => {
    expect(mapActions({ onZoomIn: () => undefined })).toEqual([{ name: 'zoomIn', label: 'Zoom in' }]);
  });
});

describe('LiveAnnouncer and visual alerts', () => {
  it('shows a captioned banner and edge flash, then clears', async () => {
    usePreferencesStore.setState({ visualAlerts: true });
    await renderWithProviders(<LiveAnnouncer />);
    await act(() => {
      visualAlert('Your courier is here');
    });
    expect(screen.getByText('Your courier is here')).toBeTruthy();
    expect(screen.getByTestId('visual-alert-flash', { includeHiddenElements: true })).toBeTruthy();
    await act(() => jest.advanceTimersByTime(4000));
    expect(screen.queryByText('Your courier is here')).toBeNull();
  });

  it('flash mode draws no caption', async () => {
    usePreferencesStore.setState({ visualAlerts: true });
    await renderWithProviders(<LiveAnnouncer />);
    await act(() => {
      visualAlert('Paid', { mode: 'flash' });
    });
    expect(screen.queryByTestId('visual-alert-banner')).toBeNull();
    expect(screen.getByTestId('visual-alert-flash', { includeHiddenElements: true })).toBeTruthy();
  });

  it('accepts announcements while mounted (iOS speaks natively, no region)', async () => {
    await renderWithProviders(<LiveAnnouncer />);
    await act(() => {
      announce('Order picked up');
    });
    expect(screen.queryByTestId('live-announcer')).toBeNull();
  });
});

describe('theme accessibility', () => {
  const surfaces = ['canvas', 'surface', 'elevated', 'sunken'] as const;

  it.each(Object.keys(themePresets) as (keyof typeof themePresets)[])('high contrast lifts %s text to 7:1 and controls to 4.5:1', (name) => {
    const hc = withContrast(themePresets[name], 'high');
    for (const scheme of ['light', 'dark'] as const) {
      const c = hc[scheme];
      for (const bg of surfaces) {
        for (const fg of ['text', 'textMuted', 'textSubtle', 'primaryText', 'dangerText', 'successText'] as const) expect(contrastRatio(c[fg], c[bg])).toBeGreaterThanOrEqual(HC_TEXT);
        for (const fg of ['control', 'lineStrong', 'primaryStrong'] as const) expect(contrastRatio(c[fg], c[bg])).toBeGreaterThanOrEqual(HC_UI);
      }
      expect(contrastRatio(c.onPrimary, c.primaryFill)).toBeGreaterThanOrEqual(HC_TEXT);
    }
    expect(withContrast(themePresets[name], 'high')).toBe(hc);
    expect(withContrast(themePresets[name])).toBe(themePresets[name]);
  });

  it('buildTheme carries bold text, high contrast and larger targets', () => {
    const t = buildTheme(themePresets.courio, 'light', 'default', { boldText: true, highContrast: true, largerTargets: true });
    expect(t).toMatchObject({ boldText: true, highContrast: true, largerTargets: true });
    expect(t.layout.minTouch).toBe(56);
    expect(t.layout.buttonHeight.sm).toBeGreaterThanOrEqual(48);
    expect(buildTheme(themePresets.courio, 'light').layout.minTouch).toBe(44);
  });

  it('Text steps up one weight with bold text', async () => {
    await renderWithProviders(<Text>Hello</Text>, { a11y: { boldText: true } });
    expect(StyleSheet.flatten(screen.getByText('Hello').props.style).fontFamily).toBe('PlusJakartaSans_600SemiBold');
  });

  it('Button grows to 56pt with larger targets', async () => {
    await renderWithProviders(<Button label="Go" size="sm" />, { a11y: { largerTargets: true } });
    const button = screen.getByRole('button', { name: 'Go' });
    expect(button.props.hitSlop.top).toBeGreaterThanOrEqual(16);
  });

  it('Tag adds a status icon only when status icons are on', async () => {
    const { rerender } = await renderWithProviders(<Tag label="Late" tone="danger" />);
    expect(screen.getByLabelText('Late')).toBeTruthy();
    const size = () => JSON.stringify(screen.toJSON()).length;
    const plain = size();
    await act(() => usePreferencesStore.setState({ statusIcons: true }));
    await rerender(<Tag label="Late" tone="danger" />);
    expect(size()).toBeGreaterThan(plain);
  });
});

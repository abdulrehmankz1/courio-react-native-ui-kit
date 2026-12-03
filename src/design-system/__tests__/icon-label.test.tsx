import { ArrowRight, MapPin } from 'lucide-react-native';
import { Dimensions, Platform, StyleSheet, type ViewStyle } from 'react-native';

import { Button, FONT_METRICS, IconLabel, OPTICAL_ICON_OFFSET_EM, textMetrics, textPlatformStyle } from '@/design-system';
import { renderWithProviders, resetAppState, screen } from '@/test-utils';

beforeEach(() => resetAppState());
afterEach(() => jest.restoreAllMocks());

const flat = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style);

describe('text metrics', () => {
  it('derives the optical offset from the font: ascender–descender centre minus x-height centre', () => {
    const expected = ((FONT_METRICS.ascender + FONT_METRICS.descender) / 2 - FONT_METRICS.xHeight / 2) / FONT_METRICS.unitsPerEm;
    expect(OPTICAL_ICON_OFFSET_EM).toBeCloseTo(expected, 6);
    expect(OPTICAL_ICON_OFFSET_EM).toBeGreaterThan(0.1);
    expect(OPTICAL_ICON_OFFSET_EM).toBeLessThan(0.2);
  });

  it('scales line box, icon and offset with the OS font scale and the text-size preference', () => {
    const base = textMetrics('body');
    const large = textMetrics('body', { fontScale: 1.3 });
    expect(base).toMatchObject({ fontSize: 15, lineHeight: 22, lineBox: 22, iconSize: 20 });
    expect(large.lineBox).toBe(Math.round(22 * 1.3));
    expect(large.iconSize).toBeGreaterThan(base.iconSize);
    expect(large.iconOffset).toBeGreaterThan(base.iconOffset);
    expect(textMetrics('body', { fontScale: 3, maxFontScale: 1.6 }).lineBox).toBe(Math.round(22 * 1.6));
    expect(textMetrics('body', { textScale: 1.12 }).lineHeight).toBe(Math.round(22 * 1.12));
  });

  it('turns off Android font padding', () => {
    if (Platform.OS === 'android') expect(textPlatformStyle).toEqual({ includeFontPadding: false, textAlignVertical: 'center' });
    else expect(textPlatformStyle).toEqual({});
  });
});

describe('IconLabel', () => {
  it('centres icon and text on one row with a variant-derived gap', async () => {
    await renderWithProviders(<IconLabel testID="row" icon={MapPin} label="Greene St, SoHo" variant="body" />);
    expect(flat('row')).toMatchObject({ flexDirection: 'row', alignItems: 'center', gap: 8 });
    expect(screen.getByText('Greene St, SoHo')).toBeOnTheScreen();
  });

  it('puts the icon in a one-line slot shifted down to the x-height centre', async () => {
    await renderWithProviders(<IconLabel testID="row" icon={MapPin} label="Pickup" variant="body" />);
    const slot = screen.getByTestId('row').children[0] as unknown as { props: { style: object }; children: { props: { style: object } }[] };
    const m = textMetrics('body');
    expect(StyleSheet.flatten(slot.props.style)).toMatchObject({ height: m.lineBox, alignItems: 'center', justifyContent: 'center', flexShrink: 0 });
    expect(StyleSheet.flatten(slot.children[0].props.style)).toMatchObject({ transform: [{ translateY: m.iconOffset }] });
  });

  it('aligns the icon to the first line when align="start"', async () => {
    await renderWithProviders(<IconLabel testID="row" align="start" icon={MapPin} label="A long address that wraps onto a second line" variant="subhead" />);
    expect(flat('row')).toMatchObject({ alignItems: 'flex-start' });
    const slot = screen.getByTestId('row').children[0] as unknown as { props: { style: object } };
    expect(StyleSheet.flatten(slot.props.style as ViewStyle)?.height).toBe(textMetrics('subhead').lineBox);
  });

  it('lets the text shrink so truncation never pushes the icon out', async () => {
    await renderWithProviders(<IconLabel testID="row" icon={MapPin} trailingIcon={ArrowRight} label="Very long label" numberOfLines={1} />);
    const label = screen.getByText('Very long label');
    expect(StyleSheet.flatten(label.props.style)).toMatchObject({ flexShrink: 1 });
    expect(label).toHaveProp('numberOfLines', 1);
    expect(screen.getByTestId('row').children).toHaveLength(3);
  });

  it('grows the slot with large OS text (1.3×)', async () => {
    const phone = Dimensions.get('window');
    Dimensions.set({ window: { ...phone, fontScale: 1.3 }, screen: { ...phone, fontScale: 1.3 } });
    await renderWithProviders(<IconLabel testID="row" icon={MapPin} label="Large text" variant="callout" />);
    const slot = screen.getByTestId('row').children[0] as unknown as { props: { style: object } };
    const m = textMetrics('callout', { fontScale: 1.3 });
    expect(StyleSheet.flatten(slot.props.style)).toMatchObject({ height: m.lineBox, minWidth: m.iconSize });
    Dimensions.set({ window: phone, screen: phone });
  });
});

describe('Button uses IconLabel', () => {
  it('keeps the label laid out (hidden) while loading so the width does not jump', async () => {
    await renderWithProviders(<Button label="Pay $24.90" leftIcon={ArrowRight} loading fullWidth={false} />);
    expect(screen.queryByText('Pay $24.90')).not.toBeOnTheScreen();
    expect(screen.getByText('Pay $24.90', { includeHiddenElements: true })).toBeTruthy();
  });
});

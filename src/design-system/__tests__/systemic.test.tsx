import { BottomTabBarHeightContext } from 'expo-router/js-tabs';
import { useState } from 'react';
import { ScrollView, Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';

import { MeAvatar } from '@/components';
import {
  Button,
  BUTTON_LABEL_LINES,
  composite,
  contrastRatio,
  disabledColors,
  HeaderDefaults,
  HScroll,
  Input,
  inputResetFor,
  layout,
  resolveHeaderVariant,
  Screen,
  segmentColors,
  SegmentedControl,
  spacing,
  TAB_BAR_RAISE,
  themePresets,
} from '@/design-system';
import { useProfileStore } from '@/store';
import { act, fireEvent, renderWithProviders, resetAppState, screen } from '@/test-utils';
import { renderScreen } from '@/test-utils/router';

type Node = { props: { style?: unknown; contentContainerStyle?: unknown } };
const flat = (node: unknown, key: 'style' | 'contentContainerStyle' = 'style') => (StyleSheet.flatten((node as Node).props[key] as ViewStyle) ?? {}) as ViewStyle;
type Json = { props?: { style?: unknown }; children?: (Json | string)[] | null } | Json[] | string | null;
const absoluteFills = (node: Json): string[] => {
  if (!node || typeof node === 'string') return [];
  if (Array.isArray(node)) return node.flatMap(absoluteFills);
  const s = (StyleSheet.flatten(node.props?.style as ViewStyle) ?? {}) as ViewStyle;
  const own = s.position === 'absolute' && typeof s.backgroundColor === 'string' && s.opacity === undefined ? [s.backgroundColor] : [];
  return [...own, ...(node.children ?? []).flatMap(absoluteFills)];
};
const schemes = Object.values(themePresets).flatMap((p) => (['light', 'dark'] as const).map((s) => [`${p.name} ${s}`, p[s], s === 'dark'] as const));

afterEach(resetAppState);

jest.setTimeout(30_000);

describe('Button', () => {
  test.each(schemes)('%s: the disabled label stays legible on a neutral (non-brand) fill', (_, c, isDark) => {
    const { bg, fg } = disabledColors(c, isDark);
    for (const surface of [c.canvas, c.surface, c.elevated]) {
      const fill = composite(bg, surface);
      expect(contrastRatio(fg, fill)).toBeGreaterThanOrEqual(2);
      expect(contrastRatio(fill, c.primaryFill)).toBeGreaterThan(1.5);
    }
  });

  it('renders disabled without fading the whole button and stays inert', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Save route" disabled onPress={onPress} />, { scheme: 'dark' });
    const button = screen.getByRole('button', { name: 'Save route' });
    expect(button).toBeDisabled();
    expect(flat(button).opacity ?? 1).toBe(1);
  });

  it('wraps a long label instead of truncating it, and shrinks it on native first', async () => {
    await renderWithProviders(<Button label="Download receipt as a PDF" fullWidth={false} onPress={() => undefined} />);
    const label = screen.getByText('Download receipt as a PDF');
    expect(label.props.numberOfLines).toBe(BUTTON_LABEL_LINES);
    expect(BUTTON_LABEL_LINES).toBeGreaterThan(1);
    expect(label.props.adjustsFontSizeToFit).toBe(true);
    expect(label.props.minimumFontScale).toBeCloseTo(0.85);
    expect((flat(label) as TextStyle).textAlign).toBe('center');
  });
});

describe('SegmentedControl', () => {
  test.each(schemes.filter(([, , dark]) => dark))('%s: the selected thumb reads at 3:1 against the track, the label at 4.5:1', (_, c) => {
    const { thumb, track } = segmentColors(c, true);
    expect(contrastRatio(thumb, track)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(c.text, thumb)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.textMuted, track)).toBeGreaterThanOrEqual(4.5);
  });

  it('still selects in dark mode', async () => {
    const onChange = jest.fn();
    await renderWithProviders(<SegmentedControl options={[{ value: 'now', label: 'As soon as possible' }, { value: 'later', label: 'Schedule' }]} value="now" onChange={onChange} />, { scheme: 'dark' });
    expect(screen.getByRole('tab', { name: 'As soon as possible' })).toBeSelected();
  });
});

describe('Input on web', () => {
  it('drops the square browser outline (the field draws its own themed focus border)', async () => {
    expect(inputResetFor('web')).toEqual({ outlineStyle: 'solid', outlineWidth: 0, outlineColor: 'transparent' });
    expect(inputResetFor('ios')).toBeNull();
    await renderWithProviders(<Input label="Search" placeholder="Search parcels" />);
    expect(flat(screen.getByPlaceholderText('Search parcels')).outlineWidth).toBeUndefined();
  });
});

describe('Screen tab inset', () => {
  it('clears the tab bar and the raised Send button inside the tabs', async () => {
    await renderWithProviders(
      <BottomTabBarHeightContext.Provider value={92}>
        <Screen header={false}>
          <Text>Rows</Text>
        </Screen>
      </BottomTabBarHeightContext.Provider>,
    );
    expect(flat(screen.getByTestId('screen-body'), 'contentContainerStyle').paddingBottom).toBe(92 + TAB_BAR_RAISE + spacing.xxl);
  });

  it('adds no raise outside the tabs', async () => {
    await renderWithProviders(<Screen header={false} />, { metrics: { frame: { x: 0, y: 0, width: 402, height: 874 }, insets: { top: 62, right: 0, bottom: 34, left: 0 } } });
    expect(flat(screen.getByTestId('screen-body'), 'contentContainerStyle').paddingBottom).toBe(34 + spacing.xxl);
  });
});

describe('Header system', () => {
  it('resolves explicit variant, then shorthands, then the stack default', () => {
    expect(resolveHeaderVariant({ variant: 'large', transparent: true }, 'standard')).toBe('large');
    expect(resolveHeaderVariant({ large: true }, 'transparent')).toBe('large');
    expect(resolveHeaderVariant({ transparent: true }, 'standard')).toBe('transparent');
    expect(resolveHeaderVariant({ transparent: false }, 'transparent')).toBe('standard');
    expect(resolveHeaderVariant({}, 'transparent')).toBe('transparent');
  });

  it('a large header shows the collapsing large title', async () => {
    await renderScreen(<Screen header={{ title: 'Settings', variant: 'large' }} />);
    expect(screen.getAllByText('Settings')).toHaveLength(2);
  });

  it('a stack default applies to screens that do not choose, and a screen can opt out', async () => {
    await renderScreen(
      <HeaderDefaults variant="large">
        <Screen header={{ title: 'Help center' }} />
      </HeaderDefaults>,
    );
    expect(screen.getAllByText('Help center')).toHaveLength(2);
    await renderScreen(
      <HeaderDefaults variant="large">
        <Screen header={{ title: 'Edit address', variant: 'standard' }} />
      </HeaderDefaults>,
    );
    expect(screen.getAllByText('Edit address')).toHaveLength(1);
  });

  it('standard bars rest on the screen colour, so there is no separate band', async () => {
    const colors = themePresets.courio.light;
    await renderScreen(<Screen header={{ title: 'About' }} background="surface" />, { scheme: 'light' });
    expect(absoluteFills(screen.toJSON())).toContain(colors.surface);
    await renderScreen(<Screen header={{ title: 'About' }} />, { scheme: 'light' });
    expect(absoluteFills(screen.toJSON())).toContain(colors.canvas);
  });
});

describe('HScroll', () => {
  it('bleeds to the screen edge and keeps the first item on the gutter', async () => {
    await renderWithProviders(
      <HScroll testID="row">
        <Text>Chip</Text>
      </HScroll>,
    );
    const row = screen.getByTestId('row');
    expect(flat(row).marginHorizontal).toBe(-layout.screenGutter);
    expect(flat(row, 'contentContainerStyle').paddingHorizontal).toBe(layout.screenGutter);
  });

  it('scrolls the active item to the centre of the row when it changes', async () => {
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo').mockImplementation(() => undefined);
    const Row = () => {
      const [active, set] = useState(0);
      return (
        <>
        <Pressable testID="next" onPress={() => set(2)} />
        <HScroll testID="row" activeIndex={active}>
          {['One', 'Two', 'Three'].map((t) => (
            <View key={t} testID={t} />
          ))}
        </HScroll>
        </>
      );
    };
    await renderWithProviders(<Row />);
    await fireEvent(screen.getByTestId('row'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 200, height: 40 } } });
    for (const [i, t] of ['One', 'Two', 'Three'].entries()) await fireEvent(screen.getByTestId(t), 'layout', { nativeEvent: { layout: { x: i * 150, y: 0, width: 100, height: 40 } } });
    scrollTo.mockClear();
    await fireEvent.press(screen.getByTestId('next'));
    expect(scrollTo).toHaveBeenCalledWith({ x: 250, animated: true });
    scrollTo.mockRestore();
  });
});

describe('MeAvatar', () => {
  it('shows the illustrated avatar picked in profile setup, else the monogram', async () => {
    await renderWithProviders(<MeAvatar name="Leila Haddad" />);
    expect(screen.getByText('LH')).toBeOnTheScreen();
    await act(async () => useProfileStore.getState().updateProfile({ firstName: 'Lea' }, 2));
    expect(screen.queryByText('LH')).not.toBeOnTheScreen();
    expect(screen.getByLabelText('Lea Haddad')).toBeOnTheScreen();
  });
});

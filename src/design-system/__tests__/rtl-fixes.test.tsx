import { ScrollView, Text } from 'react-native';

import { PhoneInput } from '@/components';
import { DirectionProvider, HScroll } from '@/design-system';
import { act, renderWithProviders, resetAppState, screen } from '@/test-utils';

beforeEach(resetAppState);

describe('PhoneInput in RTL', () => {
  test('isolates the dial code and keeps the number left to right', async () => {
    await renderWithProviders(
      <DirectionProvider value="rtl">
        <PhoneInput value="" onChange={jest.fn()} defaultCountry="US" testID="phone" />
      </DirectionProvider>,
    );
    expect(screen.getByText('⁦+1⁩')).toBeOnTheScreen();
    expect(screen.getByTestId('phone').props.style.writingDirection).toBe('ltr');
  });

  test('leaves the dial code untouched in LTR', async () => {
    await renderWithProviders(<PhoneInput value="" onChange={jest.fn()} defaultCountry="US" />);
    expect(screen.getByText('+1')).toBeOnTheScreen();
  });
});

describe('HScroll direction change', () => {
  test('returns to the start when the layout goes back to LTR', async () => {
    const proto = ScrollView.prototype as unknown as { scrollTo: () => void; scrollToEnd: () => void };
    const scrollTo = jest.spyOn(proto, 'scrollTo').mockImplementation(() => {});
    const scrollToEnd = jest.spyOn(proto, 'scrollToEnd').mockImplementation(() => {});
    const ui = (dir: 'ltr' | 'rtl') => (
      <DirectionProvider value={dir}>
        <HScroll>
          <Text>A</Text>
        </HScroll>
      </DirectionProvider>
    );
    const view = await renderWithProviders(ui('rtl'));
    expect(scrollToEnd).toHaveBeenCalled();
    scrollTo.mockClear();
    await act(async () => view.rerender(ui('ltr')));
    expect(scrollTo).toHaveBeenCalledWith({ x: 0, animated: false });
  });
});

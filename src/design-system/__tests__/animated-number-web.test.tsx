import { act, renderWithProviders, screen } from '@/test-utils';

import { AnimatedNumber } from '../components/AnimatedNumber';

// Render the react-native-web branch, which cannot apply animated `text` props.
jest.mock('../platform', () => ({ ...jest.requireActual('../platform'), isWeb: true }));

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('AnimatedNumber on web', () => {
  it('counts up through real text and lands on the exact value', async () => {
    await renderWithProviders(<AnimatedNumber value={1280.5} decimals={2} prefix="$" />, { motion: 'full' });
    const label = () => screen.getByLabelText('$1,280.50');
    expect(label()).toHaveTextContent('$0.00');
    await act(async () => {
      await jest.advanceTimersByTimeAsync(300);
    });
    expect(label()).not.toHaveTextContent('$0.00');
    expect(label()).not.toHaveTextContent('$1,280.50');
    await act(async () => {
      await jest.advanceTimersByTimeAsync(1200);
    });
    expect(label()).toHaveTextContent('$1,280.50');
  });

  it('shows the final value immediately with reduced motion', async () => {
    await renderWithProviders(<AnimatedNumber value={42} suffix=" kg" />, { motion: 'reduced' });
    await act(async () => {
      await jest.advanceTimersByTimeAsync(50);
    });
    expect(screen.getByLabelText('42 kg')).toHaveTextContent('42 kg');
  });
});

import { Text } from 'react-native';

import { Screen } from '@/design-system';
import { fireEvent, renderScreen, resetAppState, screen } from '@/test-utils/router';

afterEach(resetAppState);

describe('Screen + Header', () => {
  it('renders the title and hides the back button on the first screen', async () => {
    await renderScreen(
      <Screen header={{ title: 'Wallet' }}>
        <Text>Balance</Text>
      </Screen>,
    );
    expect(screen.getByRole('header', { name: 'Wallet' })).toBeOnTheScreen();
    expect(screen.getByText('Balance')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeOnTheScreen();
  });

  it('shows a back button when forced and calls a custom handler', async () => {
    const onBack = jest.fn();
    await renderScreen(<Screen header={{ title: 'Top up', back: onBack, backLabel: 'Wallet' }} />, { scheme: 'dark', preset: 'forest' });
    const back = screen.getByRole('button', { name: 'Back to Wallet' });
    await fireEvent.press(back);
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});

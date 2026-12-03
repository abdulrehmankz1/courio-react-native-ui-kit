import type { ReactElement } from 'react';

import {
  AddCardScreen,
  CardsScreen,
  MethodsScreen,
  PlansScreen,
  RequestScreen,
  RewardsScreen,
  StatementsScreen,
  SuccessScreen,
  TopUpScreen,
  TransactionDetailScreen,
  WalletScreen,
  WithdrawScreen,
} from '@/features/wallet';
import { makeReference } from '@/features/wallet/success';
import { renderWithProviders, resetAppState, screen } from '@/test-utils';

let mockParams: Record<string, string> = {};

jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  router: { canGoBack: () => false, push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => mockParams,
  useFocusEffect: jest.fn(),
}));

beforeEach(() => {
  jest.useFakeTimers();
  mockParams = { id: 'tx_01', kind: 'topup', amount: '50', currency: 'USD', detail: 'Visa Signature', ref: makeReference('CRT') };
});
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

const SCREENS: [string, () => ReactElement, string][] = [
  ['WalletScreen', () => <WalletScreen />, 'Available balance'],
  ['TopUpScreen', () => <TopUpScreen />, 'Pay with'],
  ['WithdrawScreen', () => <WithdrawScreen />, 'Withdraw all'],
  ['TransactionDetailScreen', () => <TransactionDetailScreen />, 'Delivery CR-48213'],
  ['CardsScreen', () => <CardsScreen />, 'Tap the stack'],
  ['AddCardScreen', () => <AddCardScreen />, 'Card number'],
  ['SuccessScreen', () => <SuccessScreen />, 'Wallet topped up'],
  ['RewardsScreen', () => <RewardsScreen />, 'Silver tier'],
  ['PlansScreen', () => <PlansScreen />, 'Most popular'],
  ['MethodsScreen', () => <MethodsScreen />, 'Digital wallets'],
  ['RequestScreen', () => <RequestScreen />, 'Pick everyone sharing the cost'],
  ['StatementsScreen', () => <StatementsScreen />, 'Money in'],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'ocean'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(SCREENS)('%s renders', async (_name, build, text) => {
    await renderWithProviders(build(), { scheme, preset });
    expect((await screen.findAllByText(text, { exact: false }, { timeout: 4000 })).length).toBeGreaterThan(0);
  });
});

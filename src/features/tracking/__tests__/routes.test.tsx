import { formatTime, minutesAfter } from '@/services';
import { renderRoute, resetAppState, screen } from '@/test-utils/router';

import { useOrderActivityStore } from '../../orders/store';
import { resetTrips } from '../hooks/use-live-progress';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  resetTrips();
  useOrderActivityStore.getState().reset();
  jest.useRealTimers();
});

const ROUTES: [string, string][] = [
  ['/orders', 'Orders'],
  ['/orders/ord_48213', 'Journey'],
  ['/orders/ord_47604', 'Order cancelled'],
  ['/orders/receipt/ord_47851', 'Receipt'],
  ['/orders/reschedule/ord_48177', 'Delivery window'],
  ['/orders/instructions/ord_48213', 'Gate or building code'],
  ['/orders/return/ord_47988', 'What would you like to do?'],
  ['/orders/claim/ord_47851', 'Value of affected items'],
  ['/track/ord_48213', 'Arriving in'],
  ['/track/map/ord_48213', 'Arriving in'],
  ['/track/guest', 'Track any Courio parcel'],
  ['/courier/cur_marco?order=ord_48213', 'What customers say'],
  ['/call/ord_48213', 'Calling'],
  ['/chat/ord_48213', 'Picked up your parcel'],
  ['/help/support-chat', 'How can I help today'],
  ['/delivered/ord_48213', 'Delivered'],
  ['/proof/ord_48213', 'Sign to confirm receipt'],
  ['/proof/ord_47988', 'Signed by'],
  ['/rate/ord_48151', 'How was your delivery'],
  ['/tip/ord_48151', 'Say thanks to'],
  ['/report/ord_48213', 'What went wrong?'],
  ['/cancel/ord_48190', 'Why are you cancelling?'],
  ['/cancel/ord_47988', "can't be cancelled"],
  ['/orders/ord_99999', "can't find this order"],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'ocean'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(ROUTES)('renders %s', async (url, text) => {
    await renderRoute(url, { scheme, preset, settle: 3000 });
    expect((await screen.findAllByText(text, { exact: false })).length).toBeGreaterThan(0);
  });
});

// V-12: a hooks-order or TDZ error in LiveTracking reached the device, so pin the live route and its clock.
describe('live tracking route', () => {
  test.each(['/track/ord_48213', '/track/map/ord_48213'])('%s renders the live trip without the error fallback', async (url) => {
    await renderRoute(url, { settle: 3000 });
    expect(screen.queryByText('Try again')).toBeNull();
    const label = screen.getByLabelText(/arriving in \d+ minutes/).props.accessibilityLabel as string;
    const minutes = Number(/arriving in (\d+) minutes/.exec(label)?.[1]);
    expect(screen.getAllByText(`Arriving ${formatTime(minutesAfter(minutes))}`, { exact: false }).length).toBeGreaterThan(0);
  });
});

describe('guest tracking', () => {
  test('shows no courier contact or order actions that need an account', async () => {
    await renderRoute('/track/ord_48213', { session: 'guest' });
    expect(screen.getByText('Log in to contact the courier')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Message Marco Rinaldi')).toBeNull();
    expect(screen.queryByLabelText('Call Marco Rinaldi')).toBeNull();
    expect(screen.queryByLabelText('Full screen map')).toBeNull();
  });

  test('a reschedule deep link for a parcel already with the courier explains why it is blocked', async () => {
    await renderRoute('/orders/reschedule/ord_48213');
    expect(screen.getByText("This delivery can't be rescheduled")).toBeOnTheScreen();
  });
});

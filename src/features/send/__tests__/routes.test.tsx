import { renderRoute, resetAppState, screen } from '@/test-utils/router';
import { useSendDraftStore } from '@/store';

import { useCustomsStore } from '../customs-store';

jest.setTimeout(60_000);

let errors: string[] = [];
beforeEach(() => {
  jest.useFakeTimers();
  errors = [];
  jest.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    errors.push(args.map(String).join(' ').slice(0, 300));
  });
});
afterEach(() => {
  jest.restoreAllMocks();
  resetAppState();
  jest.useRealTimers();
});

const home = { id: 'adr_home', label: 'Home', line1: '214 Bedford Ave, Apt 5C', area: 'Williamsburg', city: 'New York', country: 'United States', lat: 40.7178, lng: -73.9577, contactName: 'Leila Haddad', phone: '+13475550142', isDefault: true, kind: 'home' as const };
const studio = { ...home, id: 'adr_work', label: 'Studio', line1: '88 Greene St', area: 'SoHo', lat: 40.7243, lng: -74.0018, isDefault: false, kind: 'work' as const };

const ROUTES: [string, string][] = [
  ['/send', 'Where to?'],
  ['/send/package', 'What are you sending?'],
  ['/send/vehicle', 'Pick a vehicle'],
  ['/send/schedule', 'When should we pick up?'],
  ['/send/recipient', 'Who receives it?'],
  ['/send/extras', 'Promo code'],
  ['/send/review', 'Review'],
  ['/send/payment', 'Other ways to pay'],
  ['/send/finding', 'Finding your courier'],
  ['/send/multi-stop', 'Drop-offs'],
  ['/send/customs', 'Type of shipment'],
  ['/send/templates', 'Contracts to the studio'],
  ['/send/recurring', 'Repeats'],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'courio'],
  ['dark', 'forest'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(ROUTES)('%s renders', async (url, text) => {
    useSendDraftStore.setState({ pickup: home, drop: studio, recipient: { name: 'Samir Haddad', phone: '+442079460117' }, package: { size: 'S', weightKg: 1, description: 'Documents', fragile: false } });
    useCustomsStore.setState({ category: null });
    await renderRoute(url, { scheme, preset });
    expect(screen.getAllByText(text, { exact: false }).length).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
});

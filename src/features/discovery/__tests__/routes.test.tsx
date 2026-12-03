import { renderRoute, resetAppState, screen } from '@/test-utils/router';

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

const ROUTES: [string, string][] = [
  ['/home', 'Send with Courio'],
  ['/home/map', 'Send something nearby'],
  ['/services/courier', 'How it works'],
  ['/services/unknown', 'not available'],
  ['/services/moving', 'How big is the home?'],
  ['/services/international', 'Destination'],
  ['/quote', 'Estimated price'],
  ['/scan', 'Scan parcel code'],
  ['/promos', 'Same-day, door to door'],
  ['/promos/pr_move25', 'MOVE25'],
  ['/search', 'Recent'],
  ['/notifications', 'Today'],
  ['/addresses', 'Your places'],
  ['/addresses/edit?id=adr_home', 'Default pickup'],
  ['/addresses/edit', 'New place'],
  ['/lockers', 'Lockers and pickup points'],
  ['/contacts', 'Favourites'],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'courio'],
  ['light', 'mono'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(ROUTES)('%s renders', async (url, text) => {
    await renderRoute(url, { scheme, preset });
    expect(screen.getAllByText(text, { exact: false }).length).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
});

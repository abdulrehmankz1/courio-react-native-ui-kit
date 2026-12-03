import { useOnboardingStore } from '@/store';
import { advanceTime, fireEvent, renderRoute, resetAppState, screen } from '@/test-utils/router';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

const ROUTES: [string, string][] = [
  ['/legal', 'Legal'],
  ['/legal/privacy', 'Privacy Policy'],
  ['/legal/terms', 'Terms of Service'],
  ['/legal/licenses', 'Open-source licences'],
  ['/legal/data', 'Data and account'],
  ['/legal/permissions', 'Permissions and cookies'],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'courio'],
  ['light', 'ocean'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(ROUTES)('renders %s', async (url, title) => {
    await renderRoute(url, { scheme, preset });
    expect(screen.getAllByRole('header', { name: title }).length).toBeGreaterThan(0);
  });
});

describe('legal documents', () => {
  test.each(['/legal/privacy', '/legal/terms'])('%s is marked as a sample with headed sections', async (url) => {
    await renderRoute(url);
    expect(screen.getByText('Sample document — replace with your own legal text before shipping')).toBeOnTheScreen();
    expect(screen.getByText(/^Version 1\.0 · Last updated/)).toBeOnTheScreen();
    expect(screen.getAllByRole('header').length).toBeGreaterThan(8);
    expect(screen.getByRole('button', { name: 'Jump to section' })).toBeOnTheScreen();
  });

  test('privacy policy covers GDPR, CCPA and children', async () => {
    await renderRoute('/legal/privacy');
    expect(screen.getByRole('header', { name: '8. Children' })).toBeOnTheScreen();
    expect(screen.getByText(/California \(CCPA\/CPRA\)/)).toBeOnTheScreen();
  });

  test('licenses open with a skeleton, then search, expand and reflow the text', async () => {
    await renderRoute('/legal/licenses');
    await advanceTime(400);
    expect(screen.getByText(/This list covers the \d+ open-source packages/)).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Search licences'), 'lucide');
    await advanceTime(400);
    expect(screen.getByText('ISC · 1')).toBeOnTheScreen();
    expect(screen.getAllByLabelText(/^lucide-react-native /)).toHaveLength(1);
    await fireEvent.press(screen.getByLabelText(/^lucide-react-native /));
    await advanceTime(400);
    expect(screen.getByLabelText(/^lucide-react-native /)).toBeExpanded();
    expect(screen.getByText(/Permission to use, copy, modify, and\/or distribute this software for any purpose with or without fee is hereby granted/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText(/^lucide-react-native /));
    await advanceTime(400);
    expect(screen.getByLabelText(/^lucide-react-native /)).not.toBeExpanded();
    await fireEvent.changeText(screen.getByLabelText('Search licences'), 'zzz');
    await advanceTime(400);
    expect(screen.getByText('Nothing matches “zzz”')).toBeOnTheScreen();
  });

  test('legal routes open while signed out', async () => {
    useOnboardingStore.setState({ hasOnboarded: true });
    await renderRoute('/legal/terms', { session: 'guest' });
    expect(screen.getAllByRole('header', { name: 'Terms of Service' }).length).toBeGreaterThan(0);
  });
});

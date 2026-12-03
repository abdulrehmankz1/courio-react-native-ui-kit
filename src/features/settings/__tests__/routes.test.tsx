import { renderRoute, resetAppState, screen } from '@/test-utils/router';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

const ROUTES: [string, string][] = [
  ['/settings', 'Appearance'],
  ['/settings/security', 'Biometric unlock'],
  ['/settings/language', 'Language'],
  ['/settings/notifications', 'Allow notifications'],
  ['/settings/accessibility', 'Text size'],
  ['/settings/app-icon', 'Classic'],
  ['/settings/currency', 'Japanese yen'],
  ['/settings/delete-account', 'permanently erases'],
  ['/settings/privacy', 'Download my data'],
];

describe.each([
  ['light', 'courio'],
  ['dark', 'mono'],
] as const)('%s / %s', (scheme, preset) => {
  test.each(ROUTES)('renders %s', async (url, text) => {
    await renderRoute(url, { scheme, preset });
    expect(screen.getAllByText(text, { exact: false }).length).toBeGreaterThan(0);
  });
});

describe('language screen', () => {
  test('lists exactly the languages that have a string table, with the right RTL flags', async () => {
    const { TABLES, RTL_LANGUAGES } = jest.requireActual<typeof import('@/i18n/strings')>('@/i18n/strings');
    const { languages: listed } = jest.requireActual<typeof import('@/services/fixtures/catalog')>('@/services/fixtures/catalog');
    expect(listed.map((l) => l.code).sort()).toEqual(Object.keys(TABLES).sort());
    expect(listed.filter((l) => l.rtl).map((l) => l.code).sort()).toEqual(Object.keys(TABLES).filter((c) => RTL_LANGUAGES.has(c)).sort());
    await renderRoute('/settings/language');
    expect(screen.getAllByRole('radio')).toHaveLength(Object.keys(TABLES).length);
  });
});

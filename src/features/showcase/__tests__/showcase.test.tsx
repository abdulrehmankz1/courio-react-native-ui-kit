import { showcaseSections } from '../sections';
import { advanceTime, fireEvent, renderRoute, resetAppState, screen } from '@/test-utils/router';

// Renders the full gallery route; under a parallel full run it needs more than the 5s default.
jest.setTimeout(30_000);

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

describe('showcase data', () => {
  test('sections and entries have unique ids', () => {
    const ids = showcaseSections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    showcaseSections.forEach((s) => expect(new Set(s.entries.map((e) => e.id)).size).toBe(s.entries.length));
  });
});

describe.each([
  ['light', 'courio'],
  ['dark', 'ocean'],
] as const)('%s / %s', (scheme, preset) => {
  test('renders the gallery', async () => {
    await renderRoute('/showcase', { scheme, preset });
    expect(screen.getAllByText('Foundations').length).toBeGreaterThan(0);
  });
});

test('renders only the first sections eagerly and jump chips select a section', async () => {
  await renderRoute('/showcase', { motion: 'reduced' });
  expect(screen.queryAllByText(showcaseSections[0].entries[0].title, { exact: false }).length).toBeGreaterThan(0);
  expect(screen.queryByText(showcaseSections[showcaseSections.length - 1].subtitle)).toBeNull();
  const chip = screen.getByRole('button', { name: 'Scaffolds' });
  await fireEvent.press(chip);
  await advanceTime(500);
  expect(screen.getByRole('button', { name: 'Scaffolds' })).toBeSelected();
});

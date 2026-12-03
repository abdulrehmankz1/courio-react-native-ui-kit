import { contrastRatio, createTheme, customTheme, scaledRadius, themePresets, type BrandInput, type CustomBrand } from '@/design-system';

import { BRAND_SWATCHES, contrastReadout, DEFAULT_BRAND, fillCorrection, formatRatio, gradeFor, hexError, hueOf, normalizeHex, snippetInput, themeSnippet, withHue } from '../model';

const brand = (patch: Partial<CustomBrand> = {}): CustomBrand => ({ ...DEFAULT_BRAND, ...patch });

// Evaluates the object literal inside the generated createTheme(...) call.
function evalSnippet(snippet: string): BrandInput {
  const body = /createTheme\((\{[\s\S]*?\})\);/.exec(snippet)?.[1];
  if (!body) throw new Error('No createTheme call in snippet');
  return new Function(`return (${body});`)() as BrandInput;
}

describe('normalizeHex / hexError', () => {
  test.each([
    ['#ff6a1a', '#FF6A1A'],
    ['FF6A1A', '#FF6A1A'],
    ['  #abc ', '#AABBCC'],
    ['f60', '#FF6600'],
  ])('accepts %p', (input, out) => {
    expect(normalizeHex(input)).toBe(out);
    expect(hexError(input)).toBeUndefined();
  });

  test.each(['', '#', '#12', '#1234', '#12345G', 'orange', '#FF6A1A00', 'rgb(0,0,0)'])('rejects %p', (input) => {
    expect(normalizeHex(input)).toBeNull();
    expect(hexError(input)).toMatch(/hex colour/);
  });
});

describe('hue', () => {
  test('keeps the hue it was given (within gamut rounding)', () => {
    for (const h of [0, 90, 210, 300]) expect(Math.abs(((hueOf(withHue('#FF6A1A', h)) - h + 540) % 360) - 180)).toBeLessThanOrEqual(3);
  });

  test('gives greys enough chroma to show the hue', () => {
    expect(withHue('#808080', 250)).not.toBe('#808080');
  });
});

describe('themeSnippet', () => {
  const cases: CustomBrand[] = [
    DEFAULT_BRAND,
    brand({ primary: '#7C3AED', neutral: 'cool' }),
    brand({ primary: '#F5C518', primaryLabel: 'dark', neutral: 'neutral', radiusScale: 1.4 }),
    brand({ primary: '#13795B', primaryLabel: 'light', radiusScale: 0.5 }),
  ];

  test.each(cases)('round-trips %p through createTheme', (b) => {
    const input = evalSnippet(themeSnippet(b));
    const fromSnippet = createTheme(input);
    const applied = customTheme(b);
    expect(fromSnippet.light).toEqual(applied.light);
    expect(fromSnippet.dark).toEqual(applied.dark);
    expect(fromSnippet.radiusScale).toBe(applied.radiusScale);
  });

  test('says where to register it', () => {
    const snippet = themeSnippet(DEFAULT_BRAND);
    expect(snippet).toContain('src/design-system/presets.ts');
    expect(snippet).toContain('themePresets');
    expect(snippet).toContain('npm run audit:contrast');
  });

  test('omits defaults', () => {
    expect(snippetInput(DEFAULT_BRAND)).not.toMatch(/primaryLabel|radiusScale/);
  });
});

describe('contrastReadout', () => {
  test('uses the contrastRatio of color.ts for every pair', () => {
    const colors = customTheme(brand({ primary: '#1F6BFF' })).light;
    for (const row of contrastReadout(colors)) {
      expect(row.ratio).toBe(contrastRatio(row.fg, row.bg));
      expect(row.grade).toBe(gradeFor(row.ratio, row.role));
    }
  });

  test('label on primary fill always passes AA after createTheme', () => {
    for (const { hex } of BRAND_SWATCHES) {
      for (const label of ['auto', 'light', 'dark'] as const) {
        const rows = contrastReadout(customTheme(brand({ primary: hex, primaryLabel: label })).light);
        expect(rows.find((r) => r.id === 'label')?.grade).not.toBe('Fail');
      }
    }
  });

  test('grades with WCAG thresholds', () => {
    expect(gradeFor(7, 'text')).toBe('AAA');
    expect(gradeFor(4.5, 'text')).toBe('AA');
    expect(gradeFor(4.49, 'text')).toBe('Fail');
    expect(gradeFor(3, 'ui')).toBe('AA');
    expect(gradeFor(2.99, 'ui')).toBe('Fail');
    expect(formatRatio(4.4999)).toBe('4.49:1');
  });
});

describe('fillCorrection', () => {
  test('reports when createTheme moved the fill', () => {
    const colors = customTheme(brand({ primary: '#F5C518', primaryLabel: 'light' })).light;
    expect(fillCorrection('#F5C518', colors)).toMatch(/^Fill darkened from #F5C518 to #[0-9A-F]{6} so its white label reaches/);
  });

  test('is silent when the picked colour is used as is', () => {
    const colors = customTheme(brand({ primary: '#141414' })).light;
    expect(fillCorrection('#141414', colors)).toBeNull();
  });
});

describe('radius scale', () => {
  test('scales corners but keeps none and pill', () => {
    const r = scaledRadius(0.5);
    expect(r.none).toBe(0);
    expect(r.pill).toBe(999);
    expect(r.lg).toBe(10);
    expect(scaledRadius(1)).toEqual(scaledRadius());
  });

  test('presets keep the default scale', () => {
    for (const p of Object.values(themePresets)) expect(p.radiusScale).toBeUndefined();
  });
});

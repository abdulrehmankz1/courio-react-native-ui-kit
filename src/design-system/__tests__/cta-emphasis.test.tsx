import { StyleSheet } from 'react-native';

import { Button, composite, contrastRatio, CTA_EMPHASIS, HC_TEXT, themePresets, withContrast } from '@/design-system';
import { renderWithProviders, resetAppState, screen } from '@/test-utils';

beforeEach(() => resetAppState());

const schemes = ['light', 'dark'] as const;
const cases = Object.values(themePresets).flatMap((preset) => schemes.map((scheme) => [preset.name, scheme, preset[scheme]] as const));
const highCases = Object.values(themePresets).flatMap((preset) => schemes.map((scheme) => [preset.name, scheme, withContrast(preset, 'high')[scheme]] as const));

async function surfaceColor(variant: (typeof CTA_EMPHASIS)[keyof typeof CTA_EMPHASIS]) {
  await renderWithProviders(<Button testID="cta" label="Track" variant={variant} inert />);
  const surface = screen.getByTestId('cta', { includeHiddenElements: true }).children[0];
  if (typeof surface === 'string') throw new Error('Expected the button surface view');
  return StyleSheet.flatten(surface.props.style).backgroundColor;
}

describe('CTA_EMPHASIS', () => {
  it('maps one solid brand action per screen and tonal actions inside cards', () => {
    expect(CTA_EMPHASIS).toEqual({ screen: 'primary', inline: 'secondary', support: 'outline', destructive: 'danger' });
  });

  it('renders the screen CTA with the brand fill and the inline CTA with the tonal wash', async () => {
    const { light } = themePresets.courio;
    expect(await surfaceColor(CTA_EMPHASIS.screen)).toBe(light.primaryFill);
    expect(await surfaceColor(CTA_EMPHASIS.inline)).toBe(light.primarySoft);
  });

  it('keeps the bright Courio orange with a dark label in both schemes', () => {
    schemes.forEach((scheme) => {
      const c = themePresets.courio[scheme];
      expect(c.primaryFill).toBe('#FF6A1A');
      expect(contrastRatio(c.onPrimary, c.primaryFill)).toBeGreaterThanOrEqual(4.5);
    });
  });

  it.each(cases)('%s %s: tonal CTA labels pass AA on cards, peach promos and the canvas', (_name, _scheme, c) => {
    [c.surface, c.peach, c.canvas].forEach((card) => {
      expect(contrastRatio(c.primaryText, composite(c.primarySoft, card))).toBeGreaterThanOrEqual(4.5);
    });
  });

  it.each(highCases)('%s %s high contrast: tonal CTA labels reach 7:1', (_name, _scheme, c) => {
    [c.surface, c.peach, c.canvas].forEach((card) => {
      expect(contrastRatio(c.primaryText, composite(c.primarySoft, card))).toBeGreaterThanOrEqual(HC_TEXT);
    });
  });
});

import { useTheme } from '@/design-system';
import { serviceIcons } from '@/illustrations';

import type { Palette } from '@/illustrations/palette';
import type { Promo } from '@/services';

import { SERVICE_CONTENT, type ServiceArtItem, type ServiceArtKey } from './service-content';

// Renders a service's illustration in the current theme palette, for `ServiceGrid art`.
export function useServiceArt() {
  const { illustration } = useTheme();
  return function renderServiceArt(item: ServiceArtItem, size: number) {
    const Art = serviceIcons[item.art];
    return <Art size={size} palette={illustration} />;
  };
}

const PROMO_ART: Record<string, ServiceArtKey> = { pr_first: 'courier', pr_locker: 'locker', pr_intl: 'international', pr_plus: 'car', pr_move25: 'moving' };

// Each offer has its own art so no illustration repeats across Home, Offers and the service pages.
export function promoArt(promo: Promo, size: number, palette: Palette) {
  const Art = serviceIcons[PROMO_ART[promo.id] ?? (promo.service ? SERVICE_CONTENT[promo.service].art : 'send')];
  return <Art size={size} palette={palette} />;
}

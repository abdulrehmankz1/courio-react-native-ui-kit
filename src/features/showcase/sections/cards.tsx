import { Package, Wallet } from 'lucide-react-native';
import { View } from 'react-native';

import { PromoCard, StatCard } from '@/components';
import { Avatar, Card, Text, toast, useTheme, type CardVariant } from '@/design-system';
import { ParcelMedium } from '@/illustrations';
import { amountProps } from '@/services';

import { DemoRow } from '../components/DemoCard';
import type { ShowcaseSection } from '../types';

const variants: CardVariant[] = ['elevated', 'outlined', 'filled', 'peach', 'primary'];

function Cards() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      {variants.map((v) => (
        <Card key={v} variant={v} onPress={() => toast.show({ title: `${v} card` })}>
          <Text variant="bodyStrong" color={v === 'primary' ? 'onPrimary' : 'text'}>
            {v}
          </Text>
          <Text variant="subhead" color={v === 'primary' ? 'onPrimary' : 'textMuted'}>
            Pressable surface with theme-aware elevation.
          </Text>
        </Card>
      ))}
    </View>
  );
}

function Stats() {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md }}>
      <StatCard label="Delivered" value={128} icon={Package} delta={{ label: '12 this week', direction: 'up' }} />
      <StatCard label="Balance" value={1240.5} format={amountProps('USD')} icon={Wallet} caption="Courio Wallet" variant="primary" />
    </View>
  );
}

function Promo() {
  const { illustration } = useTheme();
  return <PromoCard eyebrow="New" title="Free bike delivery" subtitle="Up to 10 km, any time this week." ctaLabel="Book now" onPress={() => toast.comingSoon('Promo')} art={<ParcelMedium palette={illustration} width={96} />} />;
}

function Avatars() {
  return (
    <DemoRow gap="md">
      <Avatar name="Leila Haddad" size="xs" />
      <Avatar name="Sam Okoye" size="sm" status="online" />
      <Avatar name="Mei Tanaka" size="md" status="busy" />
      <Avatar name="Diego Alvarez" size="lg" ring />
      <Avatar name="Priya Nair" size="xl" status="offline" />
    </DemoRow>
  );
}

export const cards: ShowcaseSection = {
  id: 'cards',
  title: 'Cards',
  subtitle: 'Surfaces, stats and promos.',
  entries: [
    { id: 'card', title: 'Card variants', Demo: Cards },
    { id: 'stat', title: 'StatCard', note: 'Numbers count up on mount.', Demo: Stats },
    { id: 'promo', title: 'PromoCard', Demo: Promo },
    { id: 'avatar', title: 'Avatar', note: 'xs to xl, status dot, ring.', Demo: Avatars },
  ],
};

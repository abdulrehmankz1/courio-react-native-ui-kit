import { router } from 'expo-router';
import { Award, BriefcaseBusiness, CircleHelp, CreditCard, Gift, Info, LayoutGrid, MapPin, MessageSquareHeart, Settings, Sparkles, UserPen, Wallet } from 'lucide-react-native';
import { useSharedValue } from 'react-native-reanimated';

import { MenuGroup, type MenuItem } from '@/components';
import { EmptyState, IconButton, Screen } from '@/design-system';
import { StaggerItem } from '@/motion';
import { getOrders, getRewards, moneyCopy, useService, type Currency } from '@/services';
import { useAuthStore, useCurrency } from '@/store';

import { ProfileHero, ProfileHeroSkeleton } from './components/ProfileHero';
import { RoleSwitchCard } from './components/RoleSwitchCard';
import { REFERRAL_REWARD } from './data';
import { useProfile } from './use-profile';

const account: MenuItem[] = [
  { id: 'edit', title: 'Edit profile', icon: UserPen, href: '/profile/edit' },
  { id: 'addresses', title: 'Saved addresses', icon: MapPin, href: '/addresses' },
  { id: 'payments', title: 'Payment methods', icon: CreditCard, href: '/wallet/methods' },
  { id: 'rewards', title: 'Rewards and plans', icon: Wallet, href: '/wallet/rewards' },
];

const businessItem: MenuItem = { id: 'business', title: 'Business dashboard', subtitle: 'Invoices, team and bulk shipping', icon: BriefcaseBusiness, href: '/business' };

const growItems = (currency: Currency): MenuItem[] => [
  { id: 'achievements', title: 'Achievements', icon: Award, href: '/achievements' },
  { id: 'referral', title: 'Invite friends', subtitle: `You both get ${moneyCopy(REFERRAL_REWARD, currency)} off`, icon: Gift, href: '/referral' },
];

const more: MenuItem[] = [
  { id: 'help', title: 'Help center', icon: CircleHelp, href: '/help' },
  { id: 'feedback', title: 'Send feedback', icon: MessageSquareHeart, href: '/feedback' },
  { id: 'whats-new', title: "What’s new", icon: Sparkles, href: '/whats-new' },
  { id: 'about', title: 'About Courio', icon: Info, href: '/about' },
  { id: 'showcase', title: 'Component gallery', subtitle: 'Every primitive and motion preset', icon: LayoutGrid, href: '/showcase' },
];

export function ProfileScreen() {
  const scrollY = useSharedValue(0);
  const { state, user } = useProfile();
  const isBusiness = useAuthStore((s) => s.accountType === 'business');
  const completed = useService(() => getOrders('completed'), []);
  const currency = useCurrency();
  const rewards = useService(() => getRewards(currency), [currency]);
  const stats = completed.data && rewards.data ? { deliveries: completed.data.length, points: rewards.data.points, tier: rewards.data.tier.name } : undefined;

  return (
    <Screen
      scrollY={scrollY}
      background="hero"
      header={{ title: 'Profile', back: false, variant: 'transparent', right: <IconButton icon={Settings} label="Settings" onPress={() => router.push('/settings')} /> }}
      gap="xl"
      onRefresh={state.refetch}
      refreshing={state.loading && !!user}
    >
      {user ? (
        <ProfileHero user={user} stats={stats} scrollY={scrollY} />
      ) : state.error ? (
        <EmptyState compact title="We couldn't load your profile" action={{ label: 'Try again', onPress: state.refetch }} />
      ) : (
        <ProfileHeroSkeleton />
      )}
      <StaggerItem index={1}>
        <RoleSwitchCard />
      </StaggerItem>
      <StaggerItem index={2}>
        <MenuGroup title="Account" items={isBusiness ? [businessItem, ...account] : account} />
      </StaggerItem>
      <StaggerItem index={3}>
        <MenuGroup title="Grow" items={growItems(currency)} />
      </StaggerItem>
      <StaggerItem index={4}>
        <MenuGroup title="More" items={more} />
      </StaggerItem>
    </Screen>
  );
}

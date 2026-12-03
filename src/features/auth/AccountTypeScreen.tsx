import { router } from 'expo-router';
import { Bike, BriefcaseBusiness, UserRound, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { useAuthStore, useRoleStore, type AccountKind } from '@/store';

import { roleForAccount } from './account-kind';
import { AccountTypeCard } from './components/AccountTypeCard';
import { FlowScreen } from './components/FlowScreen';
import { SETUP_STEPS } from './setup-steps';

const options: readonly { kind: AccountKind; icon: LucideIcon; title: string; description: string; perks: readonly string[] }[] = [
  { kind: 'personal', icon: UserRound, title: 'Personal', description: 'Send parcels to friends, family and marketplaces.', perks: ['Same-day city delivery', 'Live tracking and chat'] },
  { kind: 'business', icon: BriefcaseBusiness, title: 'Business', description: 'Ship orders for your shop with invoices and a team.', perks: ['Bulk upload and pickups', 'Monthly invoicing in 12 currencies'] },
  { kind: 'rider', icon: Bike, title: 'Rider', description: 'Deliver with Courio on your own schedule.', perks: ['Pick your own shifts', 'Cash out daily, or get paid weekly'] },
];

export function AccountTypeScreen() {
  const { spacing } = useTheme();
  const current = useAuthStore((s) => s.accountType);
  const setAccountType = useAuthStore((s) => s.setAccountType);
  const [kind, setKind] = useState<AccountKind>(current);

  const proceed = () => {
    setAccountType(kind);
    useRoleStore.getState().setRole(roleForAccount(kind));
    router.push('/profile-setup');
  };

  return (
    <FlowScreen
      steps={SETUP_STEPS}
      step={0}
      centered={false}
      title="How will you use Courio?"
      subtitle="Pick the one that fits best. You can switch later in Settings."
      footer={<Button label="Continue" onPress={proceed} />}
    >
      <View style={{ gap: spacing.md }} accessibilityRole="radiogroup">
        {options.map((o, i) => (
          <StaggerItem key={o.kind} index={i + 1}>
            <AccountTypeCard icon={o.icon} title={o.title} description={o.description} perks={o.perks} selected={kind === o.kind} onPress={() => setKind(o.kind)} />
          </StaggerItem>
        ))}
      </View>
    </FlowScreen>
  );
}

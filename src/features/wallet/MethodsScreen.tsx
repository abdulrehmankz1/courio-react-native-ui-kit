import { router } from 'expo-router';
import { Plus, Star, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncView, MethodMark } from '@/components';
import { ActionSheet, Button, ListGroup, ListRow, ListRowSkeleton, Screen, toast, useDisclosure, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { getPaymentOptions, removeMethod, setDefaultMethod, useService, type PaymentMethod, type PaymentMethodType } from '@/services';

import { methodSubtitle } from './components/MethodPicker';
import { useRefetchOnRefocus } from './use-refocus';

// Rows per group while loading, in GROUPS order.
const SKELETON_ROWS = [2, 2, 1, 1];

function MethodsSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }} accessibilityLabel="Loading payment methods" accessibilityRole="progressbar">
      {GROUPS.map((group, g) => (
        <ListGroup key={group.title} title={group.title}>
          {Array.from({ length: SKELETON_ROWS[g] }, (_, i) => (
            <ListRowSkeleton key={i} />
          ))}
        </ListGroup>
      ))}
    </View>
  );
}

const GROUPS: { title: string; types: PaymentMethodType[] }[] = [
  { title: 'Cards', types: ['card'] },
  { title: 'Digital wallets', types: ['wallet', 'apple_pay', 'google_pay', 'paywallet'] },
  { title: 'Bank accounts', types: ['bank'] },
  { title: 'On delivery', types: ['cash'] },
];

export function MethodsScreen() {
  const { spacing } = useTheme();
  const methods = useService(getPaymentOptions);
  const sheet = useDisclosure();
  const [active, setActive] = useState<PaymentMethod>();
  const isDefault = (m: PaymentMethod) => m.isDefault;
  useRefetchOnRefocus(methods.refetch);
  const apply = async (change: Promise<PaymentMethod[]>, done: string, label: string) => {
    try {
      await change;
      methods.refetch();
      toast.success(done, label);
    } catch (e) {
      toast.error('Couldn’t update payment methods', e instanceof Error ? e.message : undefined);
    }
  };

  return (
    <Screen
      header={{ title: 'Payment methods', variant: 'large' }}
      gap="xl"
      footer={
        <>
          <Button label="Add a card" leftIcon={Plus} onPress={() => router.push('/wallet/add-card')} />
          <Button label="Link a bank account" variant="ghost" onPress={() => toast.comingSoon('Bank linking')} />
        </>
      }
    >
      <AsyncView state={methods} skeleton={<MethodsSkeleton />}>
        {(all) => (
          <View style={{ gap: spacing.xl }}>
            {GROUPS.map((group, g) => {
              const rows = all.filter((m) => group.types.includes(m.type));
              if (!rows.length) return null;
              return (
                <StaggerItem key={group.title} index={g}>
                  <ListGroup title={group.title}>
                    {rows.map((m) => (
                      <ListRow
                        key={m.id}
                        title={m.label}
                        subtitle={isDefault(m) ? `Default${methodSubtitle(m) ? ` · ${methodSubtitle(m)}` : ''}` : methodSubtitle(m)}
                        left={<MethodMark method={m} />}
                        onPress={() => {
                          setActive(m);
                          sheet.open();
                        }}
                      />
                    ))}
                  </ListGroup>
                </StaggerItem>
              );
            })}
          </View>
        )}
      </AsyncView>
      <ActionSheet
        visible={sheet.visible}
        onClose={sheet.close}
        title={active?.label}
        options={[
          ...(active && !active.isDefault
            ? [{ label: 'Make default', icon: Star, onPress: () => void apply(setDefaultMethod(active.id), 'Default updated', active.label) }]
            : []),
          ...(active && active.type !== 'wallet'
            ? [
                {
                  label: 'Remove',
                  icon: Trash2,
                  destructive: true,
                  onPress: () => void apply(removeMethod(active.id), 'Method removed', active.label),
                },
              ]
            : []),
        ]}
      />
    </Screen>
  );
}

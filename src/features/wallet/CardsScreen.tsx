import { router } from 'expo-router';
import { Plus, Star, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncView, CardStack, CardStackSkeleton, PaymentCard, type CardStackItem, type PaymentCardTone } from '@/components';
import { Button, Dialog, ListGroup, ListRow, ListRowSkeleton, Screen, SkeletonLine, Tag, Text, toast, useDisclosure, useTheme } from '@/design-system';
import { WalletScene } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { getPaymentMethods, maskCard, removeMethod, setDefaultMethod, useService, type PaymentMethod } from '@/services';

import { useRefetchOnRefocus } from './use-refocus';

const TONES: PaymentCardTone[] = ['ink', 'brand', 'soft'];

const toItem = (m: PaymentMethod, index: number, holderFallback: string): CardStackItem => ({
  id: m.id,
  label: `${m.label}${m.last4 ? `, ending ${m.last4}` : ''}`,
  node: (
    <PaymentCard
      label={m.label}
      number={m.last4 ? `•••• •••• •••• ${m.last4}` : 'Courio virtual card'}
      holder={m.holder ?? holderFallback}
      expiry={m.expiry ?? '12/29'}
      network={m.brand ?? 'mastercard'}
      tone={TONES[index % TONES.length]}
    />
  ),
});

export function CardsScreen() {
  const { spacing, illustration } = useTheme();
  const methods = useService(getPaymentMethods);
  const [expanded, setExpanded] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
  const confirm = useDisclosure();
  useRefetchOnRefocus(methods.refetch);
  const apply = async (change: Promise<PaymentMethod[]>, done: string) => {
    try {
      methods.setData(await change);
      toast.success(done);
    } catch (e) {
      toast.error('Couldn’t update your cards', e instanceof Error ? e.message : undefined);
    }
  };

  return (
    <Screen
      header={{ title: 'Your cards', variant: 'large' }}
      gap="xl"
      footer={<Button label="Add a new card" leftIcon={Plus} onPress={() => router.push('/wallet/add-card')} />}
    >
      <AsyncView
        state={methods}
        skeleton={
          <>
            <CardStackSkeleton />
            <SkeletonLine variant="footnote" width="60%" align="center" />
            <ListGroup>
              {[0, 1, 2].map((i) => (
                <ListRowSkeleton key={i} icon={false} />
              ))}
            </ListGroup>
          </>
        }
        isEmpty={(all) => all.filter((m) => m.type === 'card').length === 0}
        empty={{
          title: 'No cards saved',
          message: 'Add a card to pay for deliveries and top up your wallet in a tap.',
          illustration: <WalletScene palette={illustration} width={180} />,
          action: { label: 'Add a card', onPress: () => router.push('/wallet/add-card') },
        }}
      >
        {(all) => {
          const cards = all.filter((m) => m.type === 'card' || m.type === 'wallet');
          const current = cards.find((c) => c.id === selectedId);
          const isDefault = (m: PaymentMethod) => m.isDefault;
          return (
            <>
              <CardStack
                items={cards.map((m, i) => toItem(m, i, 'Leila Haddad'))}
                expanded={expanded}
                onExpandedChange={setExpanded}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
              {expanded ? (
                <Button label="Stack cards" variant="ghost" size="md" onPress={() => { setExpanded(false); setSelectedId(undefined); }} />
              ) : (
                <Text variant="footnote" color="textSubtle" align="center">
                  Tap the stack to fan out all {cards.length} cards
                </Text>
              )}
              {!expanded ? (
                <ListGroup>
                  {cards.map((m) => (
                    <ListRow
                      key={m.id}
                      title={m.label}
                      subtitle={m.last4 ? `${maskCard(m.last4)} · Expires ${m.expiry}` : 'Virtual card'}
                      right={isDefault(m) ? <Tag label="Default" tone="success" /> : undefined}
                      onPress={() => {
                        setSelectedId(m.id);
                        setExpanded(true);
                      }}
                    />
                  ))}
                </ListGroup>
              ) : null}
              {expanded && current ? (
                <StaggerItem style={{ gap: spacing.md }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flex: 1 }}>
                      <Text variant="title3">{current.label}</Text>
                      <Text variant="subhead" color="textMuted">
                        {current.last4 ? `${maskCard(current.last4)} · Expires ${current.expiry}` : 'Virtual card'}
                      </Text>
                    </View>
                    {isDefault(current) ? <Tag label="Default" tone="success" /> : null}
                  </View>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    {isDefault(current) ? null : (
                      <View style={{ flex: 1 }}>
                        <Button label="Make default" variant="secondary" leftIcon={Star} size="md" onPress={() => void apply(setDefaultMethod(current.id), `${current.label} is now your default`)} />
                      </View>
                    )}
                    {current.type === 'card' ? (
                      <View style={{ flex: 1 }}>
                        <Button label="Remove" variant="outline" leftIcon={Trash2} size="md" onPress={confirm.open} />
                      </View>
                    ) : null}
                  </View>
                </StaggerItem>
              ) : null}
              <Dialog
                visible={confirm.visible}
                onClose={confirm.close}
                title="Remove this card?"
                message={current ? `${current.label} ${maskCard(current.last4)} will no longer be available for payments.` : undefined}
                tone="danger"
                actions={[
                  { label: 'Cancel', tone: 'cancel', onPress: confirm.close },
                  {
                    label: 'Remove card',
                    tone: 'danger',
                    onPress: () => {
                      if (current) void apply(removeMethod(current.id), 'Card removed');
                      setSelectedId(undefined);
                      confirm.close();
                    },
                  },
                ]}
              />
            </>
          );
        }}
      </AsyncView>
    </Screen>
  );
}

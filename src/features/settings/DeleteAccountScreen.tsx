import { Gift, History, MapPin, TriangleAlert, Wallet, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ConfirmAction } from '@/accessibility';
import { Button, Card, Checkbox, Chip, goBack, Icon, IconLabel, Screen, Text, toast, useTheme } from '@/design-system';
import { formatMoney, getOrders, getWallet, useService } from '@/services';
import { StaggerItem } from '@/motion';
import { resetSession } from '@/store';

const reasons = ['I rarely send parcels', 'Privacy concerns', 'Switching to another service', 'Too many notifications', 'Something else'];

function Consequence({ icon, title, detail }: { icon: LucideIcon; title: string; detail: string }) {
  const { colors, radius } = useTheme();
  return (
    <IconLabel
      gap="md"
      fill
      leading={
        <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon icon={icon} size="md" color="danger" />
        </View>
      }
      label={
        <View>
          <Text variant="bodyStrong">{title}</Text>
          <Text variant="subhead" color="textMuted">
            {detail}
          </Text>
        </View>
      }
    />
  );
}

export function DeleteAccountScreen() {
  const { colors, spacing, radius } = useTheme();
  const wallet = useService(getWallet, []);
  const active = useService(() => getOrders('active'), []);
  const onTheWay = active.data?.length ?? 0;
  const [understood, setUnderstood] = useState(false);
  const [reason, setReason] = useState<string | null>(null);

  const balance = wallet.data ? formatMoney(wallet.data.balance) : 'Your wallet balance';
  const points = wallet.data ? `${wallet.data.points.toLocaleString('en-US')} reward points` : 'Your reward points';

  const onConfirm = () => {
    // The route guard alone moves to /welcome; a second navigation here races it.
    void resetSession();
    toast.success('Account deleted', reason ? `Thanks for telling us: ${reason.toLowerCase()}. Your data will be erased within 30 days.` : 'Your data will be erased within 30 days.');
  };

  return (
    <Screen
      header={{ back: true }}
      gap="xl"
      footer={
        <>
          <ConfirmAction gesture="hold" tone="danger" label="Hold to delete my account" holdingLabel="Keep holding to delete…" confirmedLabel="Deleting…" onConfirm={onConfirm} disabled={!understood} accessibilityHint="Permanently deletes your account" />
          <Button label="Keep my account" variant="ghost" onPress={goBack} />
        </>
      }
    >
      <StaggerItem index={0} style={{ gap: spacing.sm }}>
        <Text variant="title1">This permanently erases your account</Text>
        <Text variant="body" color="textMuted">
          Deleting cannot be undone. The moment you confirm, you lose:
        </Text>
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.lg }}>
        <Consequence icon={Wallet} title={balance} detail="Unspent credit is forfeited. Withdraw it first if you can." />
        <Consequence icon={Gift} title={points} detail="Tier status, vouchers and referral rewards." />
        <Consequence icon={History} title="Order history and receipts" detail="Invoices cannot be re-issued afterwards." />
        <Consequence icon={MapPin} title="Saved addresses, cards and contacts" detail="Removed from every device you are signed in on." />
      </StaggerItem>
      {onTheWay > 0 ? (
      <StaggerItem index={2}>
        <Card variant="filled" radius="lg">
          <IconLabel
            icon={TriangleAlert}
            iconColor="warning"
            variant="bodyStrong"
            gap="md"
            align="start"
            fill
            label={
              <View style={{ gap: spacing.xxs }}>
                <Text variant="bodyStrong">{`You have ${onTheWay} ${onTheWay === 1 ? 'delivery' : 'deliveries'} on the way`}</Text>
                <Text variant="subhead" color="textMuted">
                  It will be completed, but you will not be able to track it or rate your courier.
                </Text>
              </View>
            }
          />
        </Card>
      </StaggerItem>
      ) : null}
      <StaggerItem index={3} style={{ gap: spacing.md }}>
        <Text variant="title3">Why are you leaving? (optional)</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {reasons.map((r) => (
            <Chip key={r} label={r} selected={reason === r} onPress={() => setReason(reason === r ? null : r)} />
          ))}
        </View>
      </StaggerItem>
      <StaggerItem index={4}>
        <View style={{ padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.dangerSoft }}>
          <Checkbox checked={understood} onChange={setUnderstood} label="I understand my account and data cannot be recovered" />
        </View>
      </StaggerItem>
    </Screen>
  );
}

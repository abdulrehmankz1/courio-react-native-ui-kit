import { router } from 'expo-router';
import { Copy, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { appLink, ConfettiBurst, ShareCapture, useShareAsImage, useShareCardRef } from '@/components';
import { Button, Card, Icon, IconLabel, PressableScale, ProgressBar, Screen, Text, toast, useTheme } from '@/design-system';
import { Referral } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { getAchievements, moneyCopy, useService } from '@/services';
import { useCurrency } from '@/store';

import { copyText } from './clipboard';
import { ReferralShareCard } from './components/ReferralShareCard';
import { REFERRAL_REWARD, referralSteps } from './data';
import { useProfile } from './use-profile';

const INVITE_GOAL = 3;

export function ReferralScreen() {
  const { colors, spacing, radius, illustration } = useTheme();
  const { user } = useProfile();
  const [burst, setBurst] = useState(0);
  const achievements = useService(getAchievements, []);
  const invited = Math.round((achievements.data?.find((a) => a.id === 'ac_referral')?.progress ?? 0) * INVITE_GOAL);
  const code = user?.referralCode ?? 'LEILA-7Q4K';
  const currency = useCurrency();
  const reward = moneyCopy(REFERRAL_REWARD, currency);
  const card = useShareCardRef();
  const link = appLink(`/signup?ref=${code}`);
  const invite = useShareAsImage(card, { title: 'Invite a friend', text: `Get ${reward} off your first Courio delivery with my code ${code}.\n${link}`, fileName: `courio-invite-${code}.png` });

  const copy = async () => {
    if (!(await copyText(code))) {
      toast.error('Couldn’t copy the code', `Your code is ${code}.`);
      return;
    }
    setBurst((n) => n + 1);
    toast.success('Code copied', `Share ${code} with a friend.`);
  };

  return (
    <Screen
      header={{ title: 'Invite friends', back: true }}
      background="hero"
      gap="xl"
      footer={<Button label="Share invite" leftIcon={Share2} loading={invite.sharing} onPress={invite.share} />}
      overlay={
        <ShareCapture ref={card}>
          <ReferralShareCard code={code} reward={reward} link={link} />
        </ShareCapture>
      }
    >
      <StaggerItem index={0} style={{ alignItems: 'center', gap: spacing.md }}>
        <Referral palette={illustration} height={180} />
        <Text variant="largeTitle" align="center">
          Give {reward}, get {reward}
        </Text>
        <Text variant="body" color="textMuted" align="center">
          Friends get {reward} off their first delivery. You get {reward} once they send it.
        </Text>
      </StaggerItem>
      <StaggerItem index={1}>
        <View>
          <PressableScale onPress={copy} haptic="success" accessibilityLabel={`Your invite code ${code}. Tap to copy`} contentStyle={{ borderRadius: radius.xl, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primaryStrong, backgroundColor: colors.surface, paddingVertical: spacing.lg, paddingHorizontal: spacing.xl, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <Text variant="overline" color="textSubtle" uppercase>
                Your code
              </Text>
              <Text variant="title1" tabular style={{ letterSpacing: 1.5 }}>
                {code}
              </Text>
            </View>
            <Icon icon={Copy} size="lg" color="primary" />
          </PressableScale>
          <ConfettiBurst burst={burst} shape="ring" />
        </View>
      </StaggerItem>
      <StaggerItem index={2}>
        <Card variant="elevated" radius="xl" padding="lg" onPress={() => router.push('/achievements')} accessibilityLabel="Connector badge progress">
          <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="bodyStrong" style={{ flex: 1 }}>
              Invite 3 friends to unlock the Connector badge
            </Text>
            <Text variant="callout" color="textMuted" tabular>
              {`${invited} of ${INVITE_GOAL}`}
            </Text>
          </View>
          <ProgressBar value={invited / INVITE_GOAL} accessibilityLabel={`${invited} of ${INVITE_GOAL} friends have sent a parcel`} />
          </View>
        </Card>
      </StaggerItem>
      <StaggerItem index={3} style={{ gap: spacing.lg }}>
        <Text variant="title3">How it works</Text>
        {referralSteps.map((s, i) => (
          <IconLabel
            key={s.id}
            gap="md"
            fill
            leading={
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Text variant="bodyStrong" color="primary">
                  {i + 1}
                </Text>
              </View>
            }
            label={
              <View>
                <Text variant="bodyStrong">{s.title}</Text>
                <Text variant="subhead" color="textMuted">
                  {moneyCopy(s.detail, currency)}
                </Text>
              </View>
            }
          />
        ))}
      </StaggerItem>
      <Text variant="footnote" color="textSubtle" align="center">
        Rewards are credited to your Courio Wallet. Terms apply.
      </Text>
    </Screen>
  );
}

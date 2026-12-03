import { View } from 'react-native';

import { ShareCard, ShareCodeBox } from '@/components';
import { useTheme } from '@/design-system';
import { Referral } from '@/illustrations';

export function ReferralShareCard({ code, reward, link }: { code: string; reward: string; link: string }) {
  const { illustration } = useTheme();
  return (
    <ShareCard eyebrow="Invite" title={`Get ${reward} off your first delivery`} subtitle={`Join Courio with my code and save ${reward} on your first parcel.`} meta={[{ label: 'Join at', value: link }]}>
      <View style={{ alignItems: 'center' }}>
        <Referral palette={illustration} height={140} />
      </View>
      <ShareCodeBox label="Invite code" code={code} />
    </ShareCard>
  );
}

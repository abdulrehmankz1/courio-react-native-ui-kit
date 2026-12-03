import { router, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { Linking } from 'react-native';
import Animated from 'react-native-reanimated';

import { ResendTimer } from '@/components';
import { Button, goBack, Icon, Text, toast, useTheme } from '@/design-system';
import { StaggerItem, useEntering } from '@/motion';
import { getCurrentUser, useService } from '@/services';
import { useProfileStore } from '@/store';

import { resendVerification } from './api';
import { Envelope } from './components/Envelope';
import { FlowScreen } from './components/FlowScreen';

export function VerifyEmailScreen() {
  const { spacing, colors } = useTheme();
  const entering = useEntering();
  const params = useLocalSearchParams<{ email?: string }>();
  const stored = useProfileStore((s) => s.overrides.email);
  const me = useService(getCurrentUser, []);
  const email = params.email ?? stored ?? me.data?.email ?? '';

  const openMail = () => Linking.openURL('mailto:').catch(() => toast.show({ title: 'No email app found', message: 'Open your inbox on any device to confirm.', tone: 'info' }));

  const badge = (
    <Animated.View entering={entering(6, 'zoom')} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.success, borderWidth: 3, borderColor: colors.canvas, alignItems: 'center', justifyContent: 'center' }}>
      <Icon icon={Check} size="md" tint={colors.onPrimary} strokeWidth={3} />
    </Animated.View>
  );

  return (
    <FlowScreen
      art={<Envelope open delay={400} width={220} badge={badge} accessibilityLabel="An opened envelope with a confirmation letter" />}
      title="Confirm your email"
      subtitle={
        <>
          We sent a confirmation link to <Text variant="bodyStrong">{email}</Text>. Tap it to activate your account.
        </>
      }
      actions={
        <>
          <Button label="I’ve confirmed my email" onPress={() => router.push('/account-type')} />
          <Button label="Open email app" variant="outline" onPress={openMail} />
        </>
      }
    >
      <StaggerItem index={2} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
        <ResendTimer label="Resend link" seconds={45} onResend={async () => {
          await resendVerification(email);
          toast.success('Link sent again', `Check ${email}, including spam.`);
        }} />
        <Button label="Change address" variant="ghost" size="sm" fullWidth={false} onPress={goBack} />
      </StaggerItem>
    </FlowScreen>
  );
}

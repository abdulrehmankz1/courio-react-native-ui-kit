import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { announce, ErrorText } from '@/accessibility';
import { feedback } from '@/audio';
import { OTPInput, ResendTimer, type OTPInputHandle } from '@/components';
import { Button, goBack, IconLabel, Text, toast, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { DEMO_MODE, formatPhone, getCurrentUser, useService } from '@/services';
import { useProfileStore } from '@/store';

import { beginSignIn, DEMO_OTP, requestOtp, verifyOtp } from './api';
import { OTP_LIMIT, useAttemptLimit } from './attempt-limit';
import { FlowScreen } from './components/FlowScreen';

const LENGTH = DEMO_OTP.length;

export function OtpScreen() {
  const { colors, spacing } = useTheme();
  const params = useLocalSearchParams<{ phone?: string }>();
  const stored = useProfileStore((s) => s.overrides.phone);
  const me = useService(getCurrentUser, []);
  const phone = params.phone ?? stored ?? me.data?.phone ?? '';
  const otp = useRef<OTPInputHandle>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const attempts = useAttemptLimit(OTP_LIMIT);

  const change = (next: string) => {
    setCode(next);
    if (error) setError(null);
  };

  const verify = async (value: string) => {
    if (value.length !== LENGTH || verifying || attempts.wait > 0) return;
    setVerifying(true);
    try {
      const session = await verifyOtp(phone, value);
      feedback.success();
      otp.current?.blur();
      beginSignIn(async () => session);
      router.push({ pathname: '/signing-in', params: { via: 'phone' } });
    } catch (e) {
      const next = attempts.fail();
      const left = OTP_LIMIT.max - next.failures;
      const message = e instanceof Error ? e.message : 'That code is not right.';
      const line = next.lockedUntil ? null : left <= 2 ? `${message} ${left} ${left === 1 ? 'try' : 'tries'} left.` : message;
      setError(line);
      if (line) announce(line, { priority: 'high', dedupe: false });
      setCode('');
    } finally {
      setVerifying(false);
    }
  };

  const paused = attempts.wait > 0;
  // The countdown ticks every second, so it is spoken once when the pause starts.
  useEffect(() => {
    if (paused) announce(`Too many wrong codes. Try again in ${OTP_LIMIT.cooldownMs / 1000} seconds.`, { priority: 'high', dedupe: false });
  }, [paused]);

  const resend = async () => {
    try {
      await requestOtp(phone);
      toast.success('New code sent', `Check your messages at ${formatPhone(phone)}`);
    } catch {
      toast.error('Couldn’t send a new code', 'Check your connection and try again.');
    }
  };

  return (
    <FlowScreen
      title="Check your messages"
      subtitle={
        <>
          Enter the code we sent to{' '}
          <Text variant="bodyStrong" tabular ltr>
            {formatPhone(phone)}
          </Text>
        </>
      }
      actions={
        <>
          <Button label="Verify and continue" onPress={() => verify(code)} loading={verifying} disabled={code.length !== LENGTH || attempts.wait > 0} />
          <Button label="Change number" variant="ghost" onPress={goBack} />
        </>
      }
    >
      <StaggerItem index={2} style={{ gap: spacing.md }}>
        <OTPInput ref={otp} value={code} onChange={change} onComplete={verify} length={LENGTH} error={!!error || attempts.wait > 0} disabled={verifying || attempts.wait > 0} testID="otp-input" />
        <View style={{ minHeight: 20, alignItems: 'center' }}>
          {verifying ? (
            <IconLabel leading={<ActivityIndicator color={colors.primaryStrong} size="small" />} variant="footnote" color="textMuted" gap="sm" label="Checking code…" />
          ) : error || attempts.wait > 0 ? (
            <ErrorText align="center" live={false}>
              {paused ? `Too many wrong codes. Try again in ${attempts.wait}s.` : (error ?? '')}
            </ErrorText>
          ) : null}
        </View>
      </StaggerItem>
      <StaggerItem index={3} style={{ gap: spacing.xs }}>
        <ResendTimer onResend={resend} />
        {DEMO_MODE ? (
          <Text variant="footnote" color="textSubtle" align="center">
            Demo code {DEMO_OTP}
          </Text>
        ) : null}
      </StaggerItem>
    </FlowScreen>
  );
}

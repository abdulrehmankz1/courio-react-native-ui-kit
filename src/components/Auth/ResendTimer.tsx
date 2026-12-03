import { RotateCcw } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { announce } from '@/accessibility';
import { Button, ProgressRing, Text, useTheme } from '@/design-system';
import { useNow } from '@/motion';

export function useCountdown(seconds: number) {
  const [endsAt, setEndsAt] = useState(() => Date.now() + seconds * 1000);
  const [running, setRunning] = useState(true);
  const now = useNow(250, running);
  // Clamped because the shared clock may lag a restart by one tick.
  const remaining = Math.min(seconds, Math.max(0, Math.ceil((endsAt - now) / 1000)));
  if (running && remaining === 0) setRunning(false);

  const restart = useCallback(() => {
    setEndsAt(Date.now() + seconds * 1000);
    setRunning(true);
  }, [seconds]);

  return { remaining, done: remaining === 0, restart };
}

export const formatCountdown = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export type ResendTimerProps = { seconds?: number; onResend: () => Promise<unknown> | void; label?: string };

export function ResendTimer({ seconds = 30, onResend, label = 'Resend code' }: ResendTimerProps) {
  const { spacing } = useTheme();
  const { remaining, done, restart } = useCountdown(seconds);
  const [sending, setSending] = useState(false);
  // Not a live region: a ticking label would be read every second, so only the end is spoken.
  const wasDone = useRef(done);
  useEffect(() => {
    if (done && !wasDone.current) announce(`${label} is available`);
    wasDone.current = done;
  }, [done, label]);

  const resend = async () => {
    setSending(true);
    try {
      await onResend();
      restart();
    } finally {
      setSending(false);
    }
  };

  if (done) return <Button label={label} variant="ghost" size="sm" fullWidth={false} leftIcon={RotateCcw} loading={sending} onPress={resend} style={{ alignSelf: 'center' }} />;
  return (
    <View
      accessible
      accessibilityLabel={`You can request a new code in ${remaining} seconds`}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, minHeight: 44 }}
    >
      <ProgressRing value={remaining / seconds} size={26} strokeWidth={3} duration="base" />
      <Text variant="callout" color="textMuted">
        {label} in{' '}
        <Text variant="callout" weight="bold" tabular>
          {formatCountdown(remaining)}
        </Text>
      </Text>
    </View>
  );
}

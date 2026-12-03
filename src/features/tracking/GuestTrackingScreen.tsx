import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { History, PackageSearch, ScanLine } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { sanitizeTracking, TextField } from '@/components';
import { Button, Chip, IconLabel, Screen, Text, useTheme } from '@/design-system';
import { OnboardTrack } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { getOrder, isServiceError } from '@/services';

import { normalizeTrackingNumber, trackingSchema, type TrackingValues } from '../orders/schemas';

const RECENT = ['CR-48213', 'CR-48102', 'CR-47988'] as const;

export function GuestTrackingScreen() {
  const { spacing, illustration, colors, isDark } = useTheme();
  const [loading, setLoading] = useState(false);
  const { control, handleSubmit, setError, setValue } = useForm<TrackingValues>({ resolver: zodResolver(trackingSchema), mode: 'onTouched', defaultValues: { code: '' } });

  const lookup = async ({ code }: TrackingValues) => {
    if (loading) return;
    const normalized = normalizeTrackingNumber(code);
    setLoading(true);
    try {
      const order = await getOrder(normalized);
      router.push({ pathname: '/track/[id]', params: { id: order.id } });
    } catch (e) {
      setError('code', {
        message: isServiceError(e) && e.code === 'not_found' ? `We couldn't find ${normalized}. Check the number on your receipt.` : 'Tracking is unavailable right now. Try again.',
      });
    } finally {
      setLoading(false);
    }
  };
  const submit = () => handleSubmit(lookup)();
  const pick = (code: string) => {
    setValue('code', code, { shouldValidate: true });
    void lookup({ code });
  };

  return (
    <Screen header={{ title: 'Track a parcel', back: true }} gap="xl">
      <StaggerItem index={0} preset="zoom" style={{ alignItems: 'center' }}>
        <OnboardTrack width={240} palette={isDark ? { ...illustration, paper: colors.elevated, stone: colors.line, successSoft: colors.successSoft, infoSoft: colors.infoSoft } : illustration} />
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.xs }}>
        <Text variant="title2">Track any Courio parcel</Text>
        <Text variant="body" color="textMuted">
          No account needed. Use the number from the SMS, email or shipping label.
        </Text>
      </StaggerItem>
      <StaggerItem index={2} style={{ gap: spacing.md }}>
        <TextField
          control={control}
          name="code"
          label="Tracking number"
          placeholder="CR-48213"
          leftIcon={PackageSearch}
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
          maxLength={14}
          format={(t) => sanitizeTracking(t)}
          accessibilityHint="Letters, digits and dashes, like CR-48213"
          returnKeyType="search"
          onSubmitEditing={submit}
        />
        <Button label="Track parcel" loading={loading} onPress={submit} />
        <Button label="Scan shipping label" variant="outline" leftIcon={ScanLine} onPress={() => router.push('/scan')} />
      </StaggerItem>
      <StaggerItem index={3} style={{ gap: spacing.md }}>
        <IconLabel icon={History} label="Recently tracked" variant="overline" color="textSubtle" uppercase />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {RECENT.map((code) => (
            <Chip key={code} label={code} size="sm" onPress={() => pick(code)} disabled={loading} />
          ))}
        </View>
      </StaggerItem>
    </Screen>
  );
}

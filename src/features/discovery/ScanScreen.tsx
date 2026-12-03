import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { Flashlight, FlashlightOff, Keyboard, PackageSearch, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OrderStatusTag, sanitizeTracking } from '@/components';
import { BottomSheet, Button, Card, goBack, IconButton, Input, Screen, Text, useDisclosure, useTheme, withAlpha } from '@/design-system';
import { haptic, useEntering } from '@/motion';
import { ACTIVE_ORDER_ID, getOrder, ServiceError, useService, type Order } from '@/services';

import { ScanFrame } from './components/ScanFrame';

const DETECT_AFTER_MS = 2600;

export function ScanScreen() {
  const { colors, spacing, layout } = useTheme();
  const insets = useSafeAreaInsets();
  const entering = useEntering();
  const manual = useDisclosure();
  const [torch, setTorch] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [found, setFound] = useState<Order | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const [looking, setLooking] = useState(false);
  const scanned = useService(() => getOrder(ACTIVE_ORDER_ID), []);

  useEffect(() => {
    if (found || manual.visible || !scanned.data) return;
    const t = setTimeout(() => {
      setFound(scanned.data ?? null);
      haptic('success');
    }, DETECT_AFTER_MS);
    return () => clearTimeout(t);
  }, [attempt, found, manual.visible, scanned.data]);

  const lookup = async () => {
    if (looking) return;
    setLooking(true);
    setCodeError(undefined);
    try {
      const order = await getOrder(code.trim().toUpperCase());
      manual.close();
      setFound(order);
      haptic('success');
    } catch (e) {
      setCodeError(e instanceof ServiceError && e.code === 'not_found' ? 'No parcel with this code. Check the label and try again.' : 'Could not look this up. Try again.');
    } finally {
      setLooking(false);
    }
  };

  const onIsland = { color: colors.onIsland };

  return (
    <Screen header={false} scroll={false} padded={false} safeTop={false} keyboard={false}>
      <StatusBar style="light" />
      <LinearGradient colors={[colors.island, withAlpha(colors.island, 0.92), colors.island]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <View style={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: layout.screenGutter, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <IconButton icon={X} label="Close scanner" color="onIsland" onPress={goBack} />
        <Text variant="headline" style={[onIsland, { flex: 1, textAlign: 'center' }]}>
          Scan parcel code
        </Text>
        <IconButton icon={torch ? Flashlight : FlashlightOff} label={torch ? 'Turn torch off' : 'Turn torch on'} color={torch ? 'warning' : 'onIsland'} onPress={() => setTorch((t) => !t)} />
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xxl }}>
        <ScanFrame size={260} detected={!!found} />
        <Text variant="callout" align="center" style={[onIsland, { opacity: 0.8, maxWidth: 280 }]} accessibilityLiveRegion="polite">
          {found ? 'Code recognised' : 'Line up the QR code on the Courio label inside the frame'}
        </Text>
      </View>

      <View style={{ paddingHorizontal: layout.screenGutter, paddingBottom: insets.bottom + spacing.lg, gap: spacing.md }}>
        {found ? (
          <Animated.View entering={entering(0, 'fadeUp')} style={{ gap: spacing.md }}>
            <Card padding="lg" radius="xl">
              <View style={{ gap: spacing.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text variant="headline" ltr>
                    {found.code}
                  </Text>
                  <OrderStatusTag status={found.status} />
                </View>
                <Text variant="subhead" color="textMuted" numberOfLines={2}>
                  {found.package.description} · {found.pickup.area} to {found.drop.area}
                </Text>
              </View>
            </Card>
            <Button label="Track this parcel" leftIcon={PackageSearch} onPress={() => router.replace({ pathname: '/track/[id]', params: { id: found.id } })} />
            <Button
              label="Scan another"
              variant="ghost"
              onPress={() => {
                setFound(null);
                setAttempt((a) => a + 1);
              }}
            />
          </Animated.View>
        ) : (
          <Button label="Enter code manually" variant="outline" leftIcon={Keyboard} onPress={manual.open} />
        )}
      </View>

      <BottomSheet visible={manual.visible} onClose={manual.close} title="Enter tracking code" snapPoints={[320]}>
        <View style={{ gap: spacing.md, paddingTop: spacing.sm }}>
          <Input
            placeholder="CR-48213"
            value={code}
            onChangeText={(v) => {
              setCode(sanitizeTracking(v));
              setCodeError(undefined);
            }}
            autoCapitalize="characters"
            autoCorrect={false}
            autoComplete="off"
            maxLength={14}
            error={codeError}
            helper="Printed under the QR code on the label"
            returnKeyType="search"
            onSubmitEditing={lookup}
            accessibilityLabel="Tracking code"
          />
          <Button label="Find parcel" onPress={lookup} loading={looking} disabled={code.trim().length < 4} />
        </View>
      </BottomSheet>
    </Screen>
  );
}

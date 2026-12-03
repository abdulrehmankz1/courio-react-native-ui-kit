import { router } from 'expo-router';
import { Bike, Radar, Star } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { feedback, usePeriodicSound } from '@/audio';
import { Island, IslandIcon, IslandLabel, IslandProgress, IslandText } from '@/components';
import { Avatar, Button, Card, Dialog, goBack, IconLabel, Screen, Text, toast, useDisclosure, useLtrRun, useTheme } from '@/design-system';
import { useEntering } from '@/motion';
import { formatMoney } from '@/services';
import { useSendDraftStore } from '@/store';

import { CourierRadar } from './components/CourierRadar';
import { sizeSpec, VEHICLE_LABEL, vehicleTypeOf } from './send-logic';
import { useBooking } from './use-booking';
import { useDemoDraft } from './use-demo-draft';
import { useDraft, useDraftQuote } from './use-draft-quote';

const STATUSES = ['Sending your request to couriers nearby', '4 couriers within 2 km', 'Waiting for the best match'];
const MATCH_AFTER_MS = 4800;
const OPEN_TRACKING_AFTER_MS = 2600;
const PING_EVERY_MS = 2400;
const FIRST_PING_MS = 900;

export function SendFindingScreen() {
  const { spacing } = useTheme();
  const ltr = useLtrRun();
  const entering = useEntering();
  const reset = useSendDraftStore((s) => s.reset);
  const pickupArea = useSendDraftStore((s) => s.pickup?.area);
  const cancel = useDisclosure();
  const openCancel = cancel.open;
  const draft = useDraft();
  useDemoDraft(true);
  const quote = useDraftQuote();
  const { booking, book, cancel: cancelBooking } = useBooking();
  const summary = draft.pickup && draft.drop ? { route: `${draft.pickup.label} → ${draft.drop.label}`, detail: `${sizeSpec(draft.package.size).label} parcel · ${VEHICLE_LABEL[vehicleTypeOf(draft.vehicleId)]}`, price: formatMoney(quote.total) } : null;
  const [status, setStatus] = useState(0);
  const matched = !!booking;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  usePeriodicSound('radar-ping', PING_EVERY_MS, !matched, FIRST_PING_MS);

  const openTracking = () => {
    if (!booking) return;
    timers.current.forEach(clearTimeout);
    reset();
    router.replace({ pathname: '/track/[id]', params: { id: booking.order.id } });
  };

  useEffect(() => {
    const list = timers.current;
    list.push(setTimeout(() => setStatus(1), 1500), setTimeout(() => setStatus(2), 3100));
    list.push(
      setTimeout(async () => {
        if (await book()) feedback.match();
        else {
          toast.error('Could not book this delivery', 'Check the details and try again.');
          goBack();
        }
      }, MATCH_AFTER_MS),
    );
    return () => list.forEach(clearTimeout);
  }, [book]);

  useEffect(() => {
    if (!matched) return;
    const t = setTimeout(openTracking, OPEN_TRACKING_AFTER_MS);
    timers.current.push(t);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- schedules once per match; openTracking is recreated every render
  }, [matched]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      openCancel();
      return true;
    });
    return () => sub.remove();
  }, [openCancel]);

  const courier = booking?.courier;
  const pickupEta = booking?.pickupEtaMin ?? 0;
  const name = courier?.name ?? 'Your courier';
  const first = name.split(' ')[0];

  return (
    <Screen
      header={false}
      scroll={false}
      background="hero"
      overlay={
        <>
          <Island
            accessibilityLabel={matched ? `${first} accepted, arriving in ${pickupEta} minutes` : 'Finding a courier'}
            leading={<IslandIcon icon={matched ? Bike : Radar} tone={matched ? 'success' : 'primary'} />}
            trailing={matched ? <IslandLabel>{`${pickupEta} min`}</IslandLabel> : undefined}
            title={matched ? `${first} is on the way` : 'Finding a courier'}
            expanded={
              <View style={{ gap: spacing.sm }}>
                <IslandText>{matched ? `${first} accepted your parcel` : STATUSES[status]}</IslandText>
                <IslandText variant="subhead" muted>
                  {matched ? `Pickup in about ${pickupEta} min` : `Searching near ${pickupArea ?? 'you'}`}
                </IslandText>
                <IslandProgress value={matched ? 1 : (status + 1) / 4} />
              </View>
            }
          />
          <Dialog
            visible={cancel.visible}
            onClose={cancel.close}
            tone="danger"
            title="Cancel this request?"
            message="You have not been charged. Your parcel details will be cleared."
            actions={[
              { label: 'Keep searching', tone: 'cancel' },
              {
                label: 'Cancel request',
                tone: 'danger',
                onPress: () => {
                  timers.current.forEach(clearTimeout);
                  cancelBooking();
                  reset();
                  router.replace('/home');
                },
              },
            ]}
          />
        </>
      }
    >
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.xxl }}>
        <View style={{ alignItems: 'center', gap: spacing.sm }} accessibilityLiveRegion="polite">
          <Text variant="title1" align="center">
            {matched ? `${first} accepted` : 'Finding your courier'}
          </Text>
          <Text key={matched ? 'm' : status} variant="body" color="textMuted" align="center">
            {matched ? 'Opening live tracking…' : STATUSES[status]}
          </Text>
        </View>
        <CourierRadar matched={matched} />
      </View>

      {courier ? (
        <Animated.View entering={entering(0, 'fadeUp')}>
          <Card padding="lg" radius="xl">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Avatar name={courier.name} uri={courier.avatarUrl} size={52} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="headline">{name}</Text>
                <Text variant="footnote" color="textMuted" numberOfLines={2}>
                  {`${courier.vehicleName} · ${ltr(courier.plate)}`}
                </Text>
              </View>
              <IconLabel icon={Star} iconColor="warning" variant="bodyStrong" tabular label={courier.rating.toFixed(2)} />
            </View>
          </Card>
          <View style={{ height: spacing.md }} />
          <Button label="Track parcel" onPress={openTracking} />
        </Animated.View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          {summary ? (
            <Card variant="outlined" padding="lg" radius="xl">
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="bodyStrong" numberOfLines={1}>
                    {summary.route}
                  </Text>
                  <Text variant="footnote" color="textMuted" numberOfLines={1}>
                    {summary.detail}
                  </Text>
                </View>
                <Text variant="headline" tabular>
                  {summary.price}
                </Text>
              </View>
            </Card>
          ) : null}
          <Button label="Cancel request" variant="ghost" onPress={cancel.open} />
        </View>
      )}
    </Screen>
  );
}

import { router } from 'expo-router';
import { BadgeCheck, Bike, CalendarCheck, Car, Clock, Languages, MessageCircle, Navigation, Phone, Share2, ShieldCheck, Star, Truck, UserRound, Van, type LucideIcon } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { Avatar, BottomSheet, Button, Card, Divider, Icon, IconLabel, Tag, Text, useTheme } from '@/design-system';
import { formatDate, formatNumber, type Courier, type VehicleType } from '@/services';

import { TRACK_CAPTION } from '../links';
import { appLink, ShareCapture, ShareCard, ShareRouteArt, useShareAsImage, useShareCardRef } from '../Share';

const VEHICLE_ICON: Record<VehicleType, LucideIcon> = { bike: Bike, car: Car, van: Van, truck: Truck };

export type CourierSheetTrip = { orderId: string; code: string; eta: string; destination: string; distanceLeft?: string; progress?: number; arrived?: boolean };

export type CourierSheetProps = { visible: boolean; onClose: () => void; courier: Courier; trip: CourierSheetTrip };

const vehicleType = (c: Courier) => c.vehicleName.split(' · ')[0] ?? c.vehicleName;

function Fact({ icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  const { spacing } = useTheme();
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
      <IconLabel icon={icon} iconColor="textMuted" label={label} variant="subhead" color="textMuted" numberOfLines={1} />
      <Text variant="subhead" weight="semibold" align="right" numberOfLines={2} style={{ flexShrink: 1 }}>
        {value}
      </Text>
    </View>
  );
}

function TripShareCard({ courier, trip }: { courier: Courier; trip: CourierSheetTrip }) {
  return (
    <ShareCard
      eyebrow="Trip details"
      title={trip.arrived ? `${courier.name} has arrived` : `${courier.name} is on the way`}
      subtitle={trip.arrived ? trip.destination : `Arriving in ${trip.eta} at ${trip.destination}`}
      status={{ label: courier.verified ? 'Verified courier' : 'Courier', tone: 'success' }}
      meta={[
        { label: 'Vehicle', value: [courier.vehicleModel ?? vehicleType(courier), courier.vehicleColor].filter(Boolean).join(' · ') },
        { label: 'Plate', value: courier.plate },
      ]}
      code={trip.code}
      codeCaption={TRACK_CAPTION}
    >
      <ShareRouteArt progress={trip.arrived ? 1 : (trip.progress ?? 0.6)} />
    </ShareCard>
  );
}

// Rider details over a live map: identity, vehicle, ETA, safety, and call / message / share / profile actions.
export function CourierSheet({ visible, onClose, courier, trip }: CourierSheetProps) {
  const { spacing } = useTheme();
  const card = useShareCardRef();
  const vehicle = [courier.vehicleModel, courier.vehicleColor].filter(Boolean).join(' · ');
  const text = !visible ? '' : `I'm tracking my Courio delivery with ${courier.name} (${vehicle || courier.vehicleName}, ${courier.plate}). ${trip.arrived ? 'Arrived' : `ETA ${trip.eta}`}.\n${appLink(`/track/${trip.orderId}`)}`;
  const { share, sharing } = useShareAsImage(card, { title: 'Share trip', text, fileName: `courio-trip-${trip.code}.png` });
  const go = (pathname: '/call/[id]' | '/chat/[id]') => {
    onClose();
    router.push({ pathname, params: { id: trip.orderId } });
  };
  const profile = () => {
    onClose();
    router.push({ pathname: '/courier/[id]', params: { id: courier.id, order: trip.orderId } });
  };
  const eta = trip.arrived ? 'Arrived' : trip.distanceLeft ? `${trip.eta} · ${trip.distanceLeft}` : trip.eta;
  return (
    <>
      <BottomSheet
        visible={visible}
        onClose={onClose}
        snapPoints={['74%']}
        accessibilityLabel="Rider details"
        footer={
          <View style={{ gap: spacing.sm, paddingBottom: spacing.md }}>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Button label="Message" variant="secondary" leftIcon={MessageCircle} fullWidth={false} style={{ flex: 1 }} accessibilityLabel={`Message ${courier.name}`} onPress={() => go('/chat/[id]')} />
              <Button label="Call" leftIcon={Phone} fullWidth={false} style={{ flex: 1 }} accessibilityLabel={`Call ${courier.name}`} onPress={() => go('/call/[id]')} />
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Button label="Share trip" variant="outline" size="sm" leftIcon={Share2} fullWidth={false} style={{ flex: 1 }} loading={sharing} onPress={share} />
              <Button label="Full profile" variant="ghost" size="sm" leftIcon={UserRound} fullWidth={false} style={{ flex: 1 }} onPress={profile} />
            </View>
          </View>
        }
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.lg, paddingBottom: spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Avatar name={courier.name} uri={courier.avatarUrl} size="xl" ring status="online" />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <Text variant="title3" numberOfLines={2}>
                {courier.name}
              </Text>
              <IconLabel
                leading={<Icon icon={Star} size={14} color="warning" fill="warning" />}
                label={`${courier.rating.toFixed(2)} · ${formatNumber(courier.trips)} trips`}
                variant="subhead"
                weight="semibold"
                color="textMuted"
                tabular
                numberOfLines={1}
              />
              {courier.verified ? <Tag label="Verified" tone="success" icon={BadgeCheck} /> : null}
            </View>
          </View>
          <Card variant="filled" padding="lg">
            <View style={{ gap: spacing.xs }}>
              <IconLabel icon={Navigation} iconColor="primaryStrong" label={trip.arrived ? 'At the drop-off' : 'On the way to'} variant="footnote" color="textMuted" />
              <Text variant="headline" numberOfLines={2}>
                {trip.destination}
              </Text>
              <IconLabel icon={Clock} label={eta} variant="subhead" weight="semibold" color="primary" tabular numberOfLines={1} />
            </View>
          </Card>
          <View style={{ gap: spacing.md }}>
            <Fact icon={VEHICLE_ICON[courier.vehicle]} label="Vehicle" value={vehicleType(courier)} />
            {vehicle ? <Fact icon={VEHICLE_ICON[courier.vehicle]} label="Model" value={vehicle} /> : null}
            <View accessible accessibilityLabel={`Plate: ${courier.plate}`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
              <Text variant="subhead" color="textMuted">
                Plate
              </Text>
              <Tag label={courier.plate} tone="neutral" variant="outline" />
            </View>
            <Divider />
            <Fact icon={Languages} label="Languages" value={courier.languages.join(', ')} />
            <Fact icon={CalendarCheck} label="Member since" value={formatDate(courier.joinedAt, { year: true })} />
          </View>
          <View style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Tag label="Masked number" tone="info" icon={ShieldCheck} />
              {courier.verified ? <Tag label="ID verified" tone="success" icon={BadgeCheck} /> : null}
            </View>
            <Text variant="footnote" color="textSubtle">
              Calls and messages go through Courio, so neither of you sees the other&apos;s phone number.
            </Text>
          </View>
        </ScrollView>
      </BottomSheet>
      {visible ? (
        <ShareCapture ref={card}>
          <TripShareCard courier={courier} trip={trip} />
        </ShareCapture>
      ) : null}
    </>
  );
}

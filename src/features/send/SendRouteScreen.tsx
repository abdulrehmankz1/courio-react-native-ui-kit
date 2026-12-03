import { router, useLocalSearchParams } from 'expo-router';
import { CalendarSync, Globe, LayoutTemplate, MapPinPlus, RotateCcw } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Card, Chip, HScroll, IconLabel, ListGroup, ListRow, SectionLabel, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatDistance, formatDuration, formatRelative, getAddresses, getOrders, useService, type ServiceType } from '@/services';
import { useSendDraftStore } from '@/store';

import { AddressPickerSheet } from './components/AddressPickerSheet';
import { RouteFields } from './components/RouteFields';
import { SendStepScreen } from './components/SendStepScreen';
import { isInternational, routeDistance, validateRoute } from './send-logic';
import { useDraftQuote } from './use-draft-quote';

const loadRecent = async () => (await getOrders('completed')).filter((o) => o.status === 'delivered').slice(0, 2);

const SERVICES: readonly ServiceType[] = ['courier', 'ride', 'car', 'truck', 'moving', 'international', 'send'];

export function SendRouteScreen() {
  const { spacing } = useTheme();
  const params = useLocalSearchParams<{ service?: string }>();
  const { pickup, drop, stops, setPickup, setDrop, setPackage, swapPoints, setService } = useSendDraftStore();
  const international = useSendDraftStore((s) => isInternational(s));
  const quote = useDraftQuote();
  const addresses = useService(getAddresses, []);
  const recent = useService(loadRecent, []);
  const [picking, setPicking] = useState<'pickup' | 'drop' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const service = SERVICES.find((s) => s === params.service);
    if (service) setService(service);
  }, [params.service, setService]);

  useEffect(() => {
    const home = addresses.data?.find((a) => a.isDefault);
    if (home && !useSendDraftStore.getState().pickup) setPickup(home);
  }, [addresses.data, setPickup]);

  const next = () => {
    const message = validateRoute({ pickup, drop });
    setError(message);
    if (!message) router.push(international ? '/send/customs' : '/send/package');
  };

  const suggestions = (addresses.data ?? []).filter((a) => a.id !== pickup?.id && a.kind !== 'home').slice(0, 5);
  const errorField = error ? (pickup ? 'drop' : 'pickup') : null;

  return (
    <SendStepScreen
      step={0}
      title="Where to?"
      cta="Choose parcel"
      onNext={next}
      overlay={
        <AddressPickerSheet
          visible={picking !== null}
          title={picking === 'pickup' ? 'Pickup from' : 'Deliver to'}
          selectedId={(picking === 'pickup' ? pickup : drop)?.id}
          excludeIds={[(picking === 'pickup' ? drop : pickup)?.id ?? '']}
          onClose={() => setPicking(null)}
          onSelect={(a) => {
            setError(null);
            if (picking === 'pickup') setPickup(a);
            else setDrop(a);
          }}
        />
      }
    >
      <RouteFields pickup={pickup} drop={drop} onPickPickup={() => setPicking('pickup')} onPickDrop={() => setPicking('drop')} onSwap={swapPoints} error={errorField} />
      {error ? (
        <Text variant="footnote" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}

      {pickup && drop ? (
        <StaggerItem>
          <Text variant="subhead" color="textMuted">
            {formatDistance(routeDistance({ pickup, drop, stops }))} · arrives in about {formatDuration(quote.etaMin)}
            {stops.length ? ` · ${stops.length} extra ${stops.length === 1 ? 'stop' : 'stops'}` : ''}
          </Text>
        </StaggerItem>
      ) : null}

      {international ? (
        <StaggerItem>
          <Card variant="peach" padding="lg">
            <IconLabel
              icon={Globe}
              iconColor="primary"
              variant="bodyStrong"
              align="start"
              gap="md"
              fill
              label={
                <View style={{ gap: 2 }}>
                  <Text variant="bodyStrong">Crossing a border</Text>
                  <Text variant="footnote" color="textMuted">
                    {pickup?.country} to {drop?.country}. You will fill a short customs form next.
                  </Text>
                </View>
              }
            />
          </Card>
        </StaggerItem>
      ) : null}

      {suggestions.length ? (
        <View style={{ gap: spacing.sm }}>
          <SectionLabel>Send again to</SectionLabel>
          <HScroll>
            {suggestions.map((a) => (
              <Chip key={a.id} label={a.label} size="sm" selected={drop?.id === a.id} onPress={() => {
                  setError(null);
                  setDrop(a);
                }} />
            ))}
          </HScroll>
        </View>
      ) : null}

      <ListGroup title="More ways to send">
        <ListRow icon={MapPinPlus} title="Add stops" subtitle={stops.length ? `${stops.length} stops on this route` : 'Up to 5 drop-offs in one trip'} onPress={() => router.push('/send/multi-stop')} />
        <ListRow icon={LayoutTemplate} title="Use a saved parcel" subtitle="Templates fill size, weight and vehicle" onPress={() => router.push('/send/templates')} />
        <ListRow icon={CalendarSync} title="Repeat on a schedule" subtitle="Weekly or monthly pickups" onPress={() => router.push('/send/recurring')} />
      </ListGroup>

      {recent.data?.length ? (
        <ListGroup title="Repeat a recent delivery">
          {recent.data.map((o) => (
            <ListRow
              key={o.id}
              icon={RotateCcw}
              title={`To ${o.drop.label}`}
              subtitle={`${o.package.description} · ${formatRelative(o.createdAt)}`}
              accessibilityHint="Fills the drop-off and parcel from this delivery"
              onPress={() => {
                setError(null);
                setDrop(o.drop);
                setPackage(o.package);
              }}
            />
          ))}
        </ListGroup>
      ) : null}
    </SendStepScreen>
  );
}

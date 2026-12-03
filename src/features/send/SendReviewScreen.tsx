import { CircleAlert } from 'lucide-react-native';
import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { PriceBreakdown, RouteStops } from '@/components';
import { Card, Divider, IconLabel, PressableScale, Tag, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatDate, formatDuration, formatPhone } from '@/services';

import { SendStepScreen } from './components/SendStepScreen';
import { sizeSpec, VEHICLE_LABEL, vehicleTypeOf } from './send-logic';
import { useDraft, useDraftQuote } from './use-draft-quote';

function Section({ title, href, children }: { title: string; href: Href; children: ReactNode }) {
  const { spacing, radius } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="overline" color="textSubtle" uppercase>
          {title}
        </Text>
        <PressableScale radius={radius.pill} onPress={() => router.dismissTo(href)} haptic="selection" accessibilityLabel={`Change ${title.toLowerCase()}`} contentStyle={{ minHeight: 32, justifyContent: 'center' }}>
          <Text variant="callout" weight="bold" color="primary">
            Change
          </Text>
        </PressableScale>
      </View>
      {children}
    </View>
  );
}

function Missing({ label, href }: { label: string; href: Href }) {
  return (
    <PressableScale onPress={() => router.dismissTo(href)} haptic="selection" accessibilityLabel={`${label}. Add it`}>
      <IconLabel icon={CircleAlert} iconColor="danger" variant="bodyStrong" color="danger" label={`${label} · Add`} />
    </PressableScale>
  );
}


export function SendReviewScreen() {
  const { spacing } = useTheme();
  const d = useDraft();
  const quote = useDraftQuote();
  const spec = sizeSpec(d.package.size);
  const sections = [
    <Section key="route" title="Route" href="/send">
      {d.pickup && d.drop ? (
        <RouteStops from={d.pickup.label} fromCaption={`${d.pickup.line1}, ${d.pickup.city}`} to={d.drop.label} toCaption={`${d.drop.line1}, ${d.drop.city}`} />
      ) : (
        <Missing label={d.pickup ? 'Drop-off not set' : 'Pickup not set'} href="/send" />
      )}
      {d.stops.length ? (
        <Text variant="footnote" color="textMuted">
          Plus {d.stops.length} stops: {d.stops.map((s) => s.label).join(', ')}
        </Text>
      ) : null}
    </Section>,
    <Section key="parcel" title="Parcel" href="/send/package">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' }}>
        <Text variant="bodyStrong">
          {spec.label} · {d.package.weightKg} kg
        </Text>
        {d.package.fragile ? <Tag label="Fragile" tone="warning" /> : null}
      </View>
      <Text variant="subhead" color={d.package.description ? 'textMuted' : 'danger'}>
        {d.package.description || 'Contents not described'}
      </Text>
    </Section>,
    <Section key="when" title="Vehicle and time" href="/send/vehicle">
      <Text variant="bodyStrong">
        {VEHICLE_LABEL[vehicleTypeOf(d.vehicleId)]} · {d.schedule.mode === 'now' ? 'Pickup now' : formatDate(d.schedule.at ?? '', { weekday: true, time: true })}
      </Text>
      <Text variant="subhead" color="textMuted">
        Delivery takes about {formatDuration(quote.etaMin)}
      </Text>
    </Section>,
    <Section key="recipient" title="Recipient" href="/send/recipient">
      {d.recipient.name ? (
        <>
          <Text variant="bodyStrong">{d.recipient.name}</Text>
          <Text variant="subhead" color="textMuted">
            {d.recipient.phone ? formatPhone(d.recipient.phone) : 'No phone yet'}
            {d.recipient.note ? ` · ${d.recipient.note}` : ''}
          </Text>
        </>
      ) : (
        <Missing label="Recipient not set" href="/send/recipient" />
      )}
    </Section>,
  ];

  return (
    <SendStepScreen step={6} title="Review" cta="Choose payment" hidePrice onNext={() => router.push('/send/payment')} disabled={!d.pickup || !d.drop || !d.recipient.name}>
      <Card padding="lg">
        <View style={{ gap: spacing.lg }}>
          {sections.map((s, i) => (
            <StaggerItem key={s.key} index={i} style={{ gap: spacing.lg }}>
              {i > 0 ? <Divider /> : null}
              {s}
            </StaggerItem>
          ))}
        </View>
      </Card>
      <StaggerItem index={sections.length}>
        <PriceBreakdown lines={quote.lines} total={quote.total} defaultExpanded />
      </StaggerItem>
      <Text variant="footnote" color="textSubtle" align="center">
        Free cancellation until a courier is assigned. Extra waiting over 5 minutes is billed per minute.
      </Text>
    </SendStepScreen>
  );
}

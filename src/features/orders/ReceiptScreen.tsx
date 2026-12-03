import { Copy, Download, ImageIcon, Link2, Share2 } from 'lucide-react-native';
import { type ReactNode } from 'react';
import { View } from 'react-native';

import { appLink, Barcode, copyShareText, RouteStops, RouteStopsSkeleton, ShareCapture, ShareCard, useShareAsImage, useShareCardRef } from '@/components';
import { ActionSheet, Button, ButtonSkeleton, Card, Divider, IconButton, Screen, Skeleton, SkeletonLine, Tag, TagSkeleton, Text, useDisclosure, useTheme } from '@/design-system';
import { LogoLockup } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { useProfile } from '@/features/profile/use-profile';
import { formatDate, formatMoney, getPaymentMethods, maskCard, roundTo, useService, type Money, type Order, type PaymentMethod, type User } from '@/services';

import { OrderAsync } from './components/OrderAsync';
import { useRouteId, useTrackingData } from './hooks';
import { useOrderActivityStore } from './store';

function Perforation() {
  const { colors, spacing, layout } = useTheme();
  const notch = 22;
  const cut = (side: 'left' | 'right') => (
    <View style={{ position: 'absolute', [side]: 0, width: notch / 2, height: notch, overflow: 'hidden' }}>
      <View
        style={{ position: 'absolute', [side]: -notch / 2, width: notch, height: notch, borderRadius: notch / 2, backgroundColor: colors.canvas, borderWidth: layout.borderWidth, borderColor: colors.lineStrong }}
      />
    </View>
  );
  return (
    <View style={{ height: notch, justifyContent: 'center', marginHorizontal: -spacing.xl }} accessibilityElementsHidden>
      {cut('left')}
      <View style={{ marginHorizontal: notch, borderTopWidth: layout.borderWidth, borderStyle: 'dashed', borderColor: colors.lineStrong }} />
      {cut('right')}
    </View>
  );
}

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ flex: 1, minWidth: 120, gap: 2 }}>
      <Text variant="caption" color="textSubtle" uppercase>
        {label}
      </Text>
      <Text variant="callout" weight="semibold">
        {children}
      </Text>
    </View>
  );
}

function Line({ label, amount, strong, tone }: { label: string; amount: Money; strong?: boolean; tone?: 'success' }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }} accessible accessibilityLabel={`${label}, ${formatMoney(amount)}`}>
      <Text variant={strong ? 'headline' : 'body'} color={strong ? 'text' : 'textMuted'} style={{ flex: 1 }}>
        {label}
      </Text>
      <Text variant={strong ? 'title2' : 'bodyStrong'} color={tone ?? 'text'} tabular>
        {formatMoney(amount)}
      </Text>
    </View>
  );
}

const methodLabel = (m?: PaymentMethod) => (m ? `${m.label}${m.last4 ? ` ${maskCard(m.last4)}` : ''}` : 'Card on file');

export const receiptNumber = (order: Order) => `RC-${order.code.replace('CR-', '')}-${new Date(order.createdAt).getUTCFullYear() % 100}`;

function receiptFigures(order: Order, tip?: Money) {
  const charges = order.priceLines.filter((l) => l.kind !== 'discount');
  const discounts = order.priceLines.filter((l) => l.kind === 'discount');
  const subtotal = { amount: roundTo(charges.reduce((t, l) => t + l.amount.amount, 0), order.total.currency), currency: order.total.currency };
  const total = tip ? { ...order.total, amount: roundTo(order.total.amount + tip.amount, order.total.currency) } : order.total;
  return { refunded: order.status === 'cancelled', charges, discounts, subtotal, total };
}

function ReceiptShareCard({ order, method, user, tip }: { order: Order; method?: PaymentMethod; user?: User; tip?: Money }) {
  const { refunded, charges, discounts, subtotal, total } = receiptFigures(order, tip);
  const lines = [
    ...charges.map((l) => ({ label: l.label, value: formatMoney(l.amount) })),
    ...(discounts.length ? [{ label: 'Subtotal', value: formatMoney(subtotal) }, ...discounts.map((l) => ({ label: l.label, value: formatMoney(l.amount), tone: 'success' as const }))] : []),
    ...(tip ? [{ label: 'Courier tip', value: formatMoney(tip) }] : []),
    { label: refunded ? 'Refunded' : 'Total', value: formatMoney(total), strong: true },
  ];
  return (
    <ShareCard
      eyebrow="Receipt"
      title={formatMoney(total)}
      subtitle={`${order.pickup.area} → ${order.drop.area}, ${order.drop.city}`}
      status={{ label: refunded ? 'Refunded' : 'Paid', tone: refunded ? 'neutral' : 'success' }}
      meta={[
        { label: 'Receipt no.', value: receiptNumber(order) },
        { label: 'Issued', value: formatDate(order.createdAt, { year: true }) },
        { label: 'Billed to', value: user?.name ?? order.recipient.name },
        { label: 'Paid with', value: methodLabel(method) },
      ]}
      lines={lines}
      route={{ from: order.pickup.line1, fromCaption: order.pickup.area, to: order.drop.line1, toCaption: `${order.drop.area} · ${order.recipient.name}` }}
      code={order.code}
    />
  );
}

function Invoice({ order, method, user, tip }: { order: Order; method?: PaymentMethod; user?: User; tip?: Money }) {
  const { spacing, illustration } = useTheme();
  const { refunded, charges, discounts, subtotal, total } = receiptFigures(order, tip);
  return (
    <Card padding="xl" radius="xl">
      <View style={{ gap: spacing.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <LogoLockup width={LOGO_W} palette={illustration} />
          <Tag label={refunded ? 'Refunded' : 'Paid'} tone={refunded ? 'neutral' : 'success'} />
        </View>
        <View style={{ gap: spacing.xs }}>
          <Text variant="title2">Receipt</Text>
          <Text variant="subhead" color="textMuted">
            {order.pickup.area} → {order.drop.area}, {order.drop.city}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg, columnGap: spacing.lg }}>
          <Meta label="Receipt no.">{receiptNumber(order)}</Meta>
          <Meta label="Issued">{formatDate(order.createdAt, { year: true })}</Meta>
          <Meta label="Billed to">{user?.name ?? order.recipient.name}</Meta>
          <Meta label="Paid with">{methodLabel(method)}</Meta>
        </View>
        <Perforation />
        <View style={{ gap: spacing.md }}>
          {charges.map((l) => (
            <Line key={l.id} label={l.label} amount={l.amount} />
          ))}
          {discounts.length ? (
            <>
              <Divider />
              <Line label="Subtotal" amount={subtotal} />
              {discounts.map((l) => (
                <Line key={l.id} label={l.label} amount={l.amount} tone="success" />
              ))}
            </>
          ) : null}
          {tip ? <Line label="Courier tip" amount={tip} /> : null}
          <Divider />
          <Line label={refunded ? 'Refunded' : 'Total'} amount={total} strong />
        </View>
        <Perforation />
        <RouteStops from={order.pickup.line1} fromCaption={`${order.pickup.area} · ${order.pickup.contactName}`} to={order.drop.line1} toCaption={`${order.drop.area} · ${order.recipient.name}`} />
        <Barcode code={order.code} />
        <Text variant="footnote" color="textSubtle" align="center">
          Courio Technologies Ltd · Prices include applicable taxes · {order.code}
        </Text>
      </View>
    </Card>
  );
}

const LOGO_W = 112;
// LogoLockup draws on a 168×48 viewBox.
const LOGO_H = (LOGO_W * 48) / 168;

function LineSkeleton({ strong }: { strong?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <SkeletonLine variant={strong ? 'headline' : 'body'} width={strong ? 70 : 130} />
      <SkeletonLine variant={strong ? 'title2' : 'bodyStrong'} width={strong ? 90 : 60} />
    </View>
  );
}

// Mirrors Invoice: logo row, title, meta grid, charge lines, route and barcode.
function InvoiceSkeleton() {
  const { spacing } = useTheme();
  return (
    <Card padding="xl" radius="xl">
      <View style={{ gap: spacing.xl }} accessibilityLabel="Loading receipt" accessibilityRole="progressbar">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Skeleton width={LOGO_W} height={LOGO_H} radius="sm" />
          <TagSkeleton width={56} />
        </View>
        <View style={{ gap: spacing.xs }}>
          <SkeletonLine variant="title2" width={110} />
          <SkeletonLine variant="subhead" width="65%" />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg, columnGap: spacing.lg }}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={{ flex: 1, minWidth: 120, gap: 2 }}>
              <SkeletonLine variant="caption" width={70} />
              <SkeletonLine variant="callout" width="80%" />
            </View>
          ))}
        </View>
        <Perforation />
        <View style={{ gap: spacing.md }}>
          <LineSkeleton />
          <LineSkeleton />
          <LineSkeleton />
          <Divider />
          <LineSkeleton strong />
        </View>
        <Perforation />
        <RouteStopsSkeleton />
        <View style={{ alignItems: 'center', gap: spacing.xs }}>
          <Skeleton width="70%" height={48} radius="xs" />
          <SkeletonLine variant="caption" width="60%" align="center" />
        </View>
        <SkeletonLine variant="footnote" width="85%" align="center" />
      </View>
    </Card>
  );
}

export function ReceiptScreen() {
  const { spacing } = useTheme();
  const id = useRouteId();
  const state = useTrackingData(id);
  const methods = useService(getPaymentMethods, []);
  const { user } = useProfile();
  const tip = useOrderActivityStore((s) => s.tips[id]);
  const order = state.data?.order;
  const method = order ? methods.data?.find((m) => m.id === order.paymentMethodId) : undefined;
  const menu = useDisclosure();
  const card = useShareCardRef();
  const link = order ? appLink(`/orders/receipt/${order.id}`) : '';
  const text = order ? `Courio receipt ${order.code} (${receiptNumber(order)}): ${formatMoney(receiptFigures(order, tip).total)} · ${formatDate(order.createdAt, { year: true })}\n${link}` : '';
  const { share, sharing } = useShareAsImage(card, { title: 'Share receipt', text, fileName: `courio-receipt-${order?.code ?? id}.png` });

  return (
    <Screen
      header={{ title: 'Receipt', back: true }}
      footer={
        order ? (
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <IconButton icon={Share2} label="More share options" variant="outline" size="lg" onPress={menu.open} />
            <Button label="Share receipt image" leftIcon={Download} fullWidth={false} style={{ flex: 1 }} loading={sharing} onPress={share} />
          </View>
        ) : state.loading ? (
          <ButtonSkeleton />
        ) : undefined
      }
      overlay={
        order ? (
          <>
            <ShareCapture ref={card}>
              <ReceiptShareCard order={order} method={method} user={user} tip={tip} />
            </ShareCapture>
            <ActionSheet
              visible={menu.visible}
              onClose={menu.close}
              title={`Share ${order.code}`}
              options={[
                { label: 'Share as image', icon: ImageIcon, onPress: share },
                { label: 'Copy link', icon: Link2, onPress: () => copyShareText(link, 'Link copied') },
                { label: 'Copy text', icon: Copy, onPress: () => copyShareText(text, 'Receipt copied') },
              ]}
            />
          </>
        ) : undefined
      }
    >
      <OrderAsync state={state} skeleton={<InvoiceSkeleton />}>
        {(data) => (
          <StaggerItem index={0}>
            <Invoice order={data.order} method={method} user={user} tip={tip} />
          </StaggerItem>
        )}
      </OrderAsync>
    </Screen>
  );
}

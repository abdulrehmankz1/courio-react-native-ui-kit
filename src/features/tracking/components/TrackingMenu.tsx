import { router } from 'expo-router';
import { Copy, FileText, MoreHorizontal, Share2 } from 'lucide-react-native';

import { copyShareText, ShareCapture, ShareCard, ShareRouteArt, TRACK_CAPTION, useShareAsImage, useShareCardRef } from '@/components';
import { ActionSheet, IconButton, useDisclosure } from '@/design-system';
import { formatDate, formatTime, ORDER_STATUS_LABEL, type Order } from '@/services';

import { orderActions } from '../../orders/order-actions';
import { isLive } from '../../orders/order-rules';
import { trackingLink, trackingShareText } from './EtaSummary';

export function TrackingShareCard({ order }: { order: Order }) {
  const delivered = order.status === 'delivered';
  return (
    <ShareCard
      eyebrow={delivered ? 'Delivered' : 'Live tracking'}
      title={delivered ? `Delivered at ${formatTime(order.eta)}` : `Arriving around ${formatTime(order.eta)}`}
      subtitle={`${order.pickup.area} → ${order.drop.area}, ${order.drop.city}`}
      status={{ label: ORDER_STATUS_LABEL[order.status], tone: delivered ? 'success' : isLive(order.status) ? 'primary' : 'neutral' }}
      meta={[
        { label: 'Tracking no.', value: order.code },
        { label: delivered ? 'Delivered' : 'Expected', value: formatDate(order.eta, { weekday: true }) },
      ]}
      route={{ from: order.pickup.line1, fromCaption: order.pickup.area, to: order.drop.line1, toCaption: `${order.drop.area} · ${order.recipient.name}` }}
      code={order.code}
      codeCaption={TRACK_CAPTION}
    >
      <ShareRouteArt progress={delivered ? 1 : order.progress} />
    </ShareCard>
  );
}

export function TrackingMenu({ order, guest = false }: { order: Order; guest?: boolean }) {
  const menu = useDisclosure();
  const card = useShareCardRef();
  const text = trackingShareText(order);
  const { share } = useShareAsImage(card, { title: 'Share live tracking', text, fileName: `courio-tracking-${order.code}.png` });
  const options = [
    { label: 'Share live tracking', icon: Share2, onPress: share },
    { label: 'Copy tracking link', icon: Copy, onPress: () => copyShareText(trackingLink(order), 'Tracking link copied') },
    ...(guest
      ? []
      : [
          { label: 'Order details', icon: FileText, onPress: () => router.push({ pathname: '/orders/[id]', params: { id: order.id } }) },
          ...orderActions(order, { receipt: true }).map((a) => ({ label: a.label, icon: a.icon, onPress: a.onPress, destructive: a.destructive })),
        ]),
  ];
  return (
    <>
      <IconButton icon={MoreHorizontal} label="More options" variant="surface" onPress={menu.open} />
      <ActionSheet visible={menu.visible} onClose={menu.close} title={order.code} options={options} />
      <ShareCapture ref={card}>
        <TrackingShareCard order={order} />
      </ShareCapture>
    </>
  );
}

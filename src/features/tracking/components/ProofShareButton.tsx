import { Share2 } from 'lucide-react-native';

import { ShareCapture, ShareCard, useShareAsImage, useShareCardRef } from '@/components';
import { IconButton } from '@/design-system';
import { formatDate, type Tracking } from '@/services';

export function ProofShareButton({ data }: { data: Tracking }) {
  const { order, courier } = data;
  const card = useShareCardRef();
  const when = formatDate(order.eta, { weekday: true, year: true, time: true });
  const { share, sharing } = useShareAsImage(card, {
    title: 'Share proof of delivery',
    text: `Courio proof of delivery ${order.code}: delivered to ${order.recipient.name} at ${order.drop.line1}, ${when}`,
    fileName: `courio-proof-${order.code}.png`,
  });
  return (
    <>
      <IconButton icon={Share2} label="Share proof of delivery" onPress={share} disabled={sharing} />
      <ShareCapture ref={card}>
        <ShareCard
          eyebrow="Proof of delivery"
          title={`Delivered to ${order.recipient.name}`}
          subtitle={`${order.drop.line1}, ${order.drop.area}`}
          status={{ label: 'Delivered', tone: 'success' }}
          meta={[
            { label: 'Delivered', value: when },
            { label: 'Courier', value: courier?.name ?? 'Courio courier' },
            { label: 'Parcel', value: order.package.description },
            { label: 'Signed by', value: order.recipient.name },
          ]}
          route={{ from: order.pickup.line1, fromCaption: order.pickup.area, to: order.drop.line1, toCaption: `${order.drop.area} · ${order.recipient.name}` }}
          code={order.code}
          codeCaption="Delivery confirmed"
        />
      </ShareCapture>
    </>
  );
}

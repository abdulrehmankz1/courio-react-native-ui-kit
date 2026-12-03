import { Share2 } from 'lucide-react-native';
import { View } from 'react-native';

import { appLink, ShareCapture, ShareCard, ShareCodeBox, useShareAsImage, useShareCardRef } from '@/components';
import { IconButton, useTheme } from '@/design-system';
import { formatDate, type Promo } from '@/services';

import { promoArt } from '../use-service-art';

function PromoArt({ promo }: { promo: Promo }) {
  const { colors, radius, illustration } = useTheme();
  return <View style={{ alignItems: 'center', backgroundColor: colors.peach, borderRadius: radius.lg }}>{promoArt(promo, 150, illustration)}</View>;
}

export function PromoShareButton({ promo }: { promo?: Promo }) {
  const card = useShareCardRef();
  const { share, sharing } = useShareAsImage(card, {
    title: 'Share offer',
    text: promo ? `${promo.title}: use code ${promo.code} on Courio before ${formatDate(promo.validUntil)}.\n${appLink(`/promos/${promo.id}`)}` : '',
    fileName: `courio-offer-${promo?.code ?? 'promo'}.png`,
  });
  return (
    <>
      <IconButton icon={Share2} label="Share offer" onPress={share} disabled={!promo || sharing} />
      {promo ? (
        <ShareCapture ref={card}>
          <ShareCard eyebrow={promo.discountLabel} title={promo.title} subtitle={promo.subtitle} meta={[{ label: 'Valid until', value: formatDate(promo.validUntil, { weekday: true }) }]}>
            <PromoArt promo={promo} />
            <ShareCodeBox label="Promo code" code={promo.code} />
          </ShareCard>
        </ShareCapture>
      ) : null}
    </>
  );
}

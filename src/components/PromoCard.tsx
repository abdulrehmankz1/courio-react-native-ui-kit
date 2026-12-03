import { ArrowRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Button, type ButtonVariant, ButtonSkeleton, Card, CTA_EMPHASIS, Skeleton, SkeletonLine, Tag, TagSkeleton, Text, type TextColor, useTheme } from '@/design-system';

// Shared by PromoCard and PromoCardSkeleton.
export const PROMO_CARD = { minHeight: 148, art: '38%', artSize: 104 } as const;

export type PromoCardTone = 'peach' | 'primary' | 'surface' | 'ink' | 'success';

type ToneStyle = { title: TextColor; body: TextColor; tag: 'primary' | 'success'; tagVariant: 'soft' | 'solid'; cta: ButtonVariant };

// Promo CTAs sit inside a card, so they follow CTA_EMPHASIS.inline; filled cards use the neutral outline.
const TONES: Record<PromoCardTone, ToneStyle> = {
  peach: { title: 'text', body: 'textMuted', tag: 'primary', tagVariant: 'soft', cta: CTA_EMPHASIS.inline },
  surface: { title: 'text', body: 'textMuted', tag: 'primary', tagVariant: 'soft', cta: CTA_EMPHASIS.inline },
  primary: { title: 'onPrimary', body: 'onPrimary', tag: 'primary', tagVariant: 'solid', cta: CTA_EMPHASIS.support },
  ink: { title: 'onIsland', body: 'onIslandMuted', tag: 'primary', tagVariant: 'solid', cta: CTA_EMPHASIS.support },
  success: { title: 'text', body: 'textMuted', tag: 'success', tagVariant: 'soft', cta: CTA_EMPHASIS.inline },
};

export type PromoCardProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  onPress: () => void;
  art?: ReactNode;
  tone?: PromoCardTone;
  width?: number;
};

export function PromoCard({ eyebrow, title, subtitle, ctaLabel = 'Book now', onPress, art, tone = 'peach', width }: PromoCardProps) {
  const { spacing } = useTheme();
  const t = TONES[tone];
  return (
    <Card variant={tone === 'surface' ? 'elevated' : tone} padding="xl" radius="xl" onPress={onPress} accessibilityLabel={`${eyebrow ? `${eyebrow}. ` : ''}${title}`} style={{ width }}>
      <View style={{ flexDirection: 'row', gap: spacing.md, minHeight: PROMO_CARD.minHeight }}>
        <View style={{ flex: 1, gap: spacing.sm, justifyContent: 'space-between' }}>
          <View style={{ gap: spacing.sm }}>
            {eyebrow ? <Tag label={eyebrow} tone={t.tag} variant={t.tagVariant} /> : null}
            <Text variant="title2" color={t.title} numberOfLines={2}>
              {title}
            </Text>
            {subtitle ? (
              <Text variant="subhead" color={t.body} numberOfLines={2}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          <Button inert label={ctaLabel} size="sm" fullWidth={false} rightIcon={ArrowRight} variant={t.cta} />
        </View>
        {art ? <View style={{ width: PROMO_CARD.art, alignItems: 'center', justifyContent: 'flex-end' }}>{art}</View> : null}
      </View>
    </Card>
  );
}

export function PromoCardSkeleton({ width, art = true }: { width?: number; art?: boolean }) {
  const { spacing, radius } = useTheme();
  return (
    <Card variant="elevated" padding="xl" radius="xl" style={{ width }}>
      <View style={{ flexDirection: 'row', gap: spacing.md, minHeight: PROMO_CARD.minHeight }} testID="promo-card-skeleton">
        <View style={{ flex: 1, gap: spacing.sm, justifyContent: 'space-between' }}>
          <View style={{ gap: spacing.sm }}>
            <TagSkeleton width={72} />
            <SkeletonLine variant="title2" lines={2} lastWidth="70%" />
            <SkeletonLine variant="subhead" lines={2} lastWidth="50%" />
          </View>
          <ButtonSkeleton size="sm" width={120} />
        </View>
        {art ? (
          <View style={{ width: PROMO_CARD.art, alignItems: 'center', justifyContent: 'flex-end' }}>
            <Skeleton width={PROMO_CARD.artSize} height={PROMO_CARD.artSize} radius={radius.lg} />
          </View>
        ) : null}
      </View>
    </Card>
  );
}

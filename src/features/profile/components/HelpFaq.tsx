import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Accordion } from '@/components';
import { Chip, Divider, EmptyState, HScroll, SectionLabel, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { EmptySearch } from '@/illustrations';
import type { Faq } from '@/services';

export type HelpFaqProps = { faqs: readonly Faq[]; query: string };

function useFaqCard() {
  const { colors, radius, isDark, shadow } = useTheme();
  return { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: isDark ? 1 : 0, borderColor: colors.line, ...(isDark ? {} : shadow('sm')) };
}

export function HelpFaq({ faqs, query }: HelpFaqProps) {
  const { spacing, radius, illustration } = useTheme();
  const card = useFaqCard();
  const [category, setCategory] = useState('All');
  const categories = useMemo(() => ['All', ...Array.from(new Set(faqs.map((f) => f.category)))], [faqs]);
  const needle = query.trim().toLowerCase();
  const items = faqs.filter((f) => (category === 'All' || f.category === category) && (!needle || `${f.question} ${f.answer}`.toLowerCase().includes(needle)));

  return (
    <View style={{ gap: spacing.md }}>
      <HScroll>
        <View style={{ width: spacing.xl - spacing.sm }} />
        {categories.map((c) => (
          <Chip key={c} label={c} selected={c === category} onPress={() => setCategory(c)} size="sm" />
        ))}
        <View style={{ width: spacing.xl - spacing.sm }} />
      </HScroll>
      {items.length === 0 ? (
        <EmptyState compact illustration={<EmptySearch palette={illustration} height={140} />} title="No answers found" message="Try a different word, or ask our team." />
      ) : (
        <View style={{ gap: spacing.sm }}>
          <SectionLabel>{category === 'All' ? 'Popular questions' : category}</SectionLabel>
          <View style={card}>
            <Accordion
              radius={radius.lg}
              items={items.map((f) => ({
                id: f.id,
                title: f.question,
                content: (
                  <Text variant="body" color="textMuted">
                    {f.answer}
                  </Text>
                ),
              }))}
            />
          </View>
        </View>
      )}
    </View>
  );
}

// Mirrors HelpFaq: small category chips, section label, then a card of accordion rows.
export function HelpFaqSkeleton({ rows = 5 }: { rows?: number }) {
  const { spacing, layout: touch } = useTheme();
  const card = useFaqCard();
  return (
    <View style={{ gap: spacing.md }} accessibilityLabel="Loading questions" accessibilityRole="progressbar">
      <HScroll scrollEnabled={false}>
        <View style={{ width: spacing.xl - spacing.sm }} />
        {[48, 80, 72, 96].map((w, i) => (
          <Skeleton key={i} width={w} height={touch.minTouch - 8} radius="pill" />
        ))}
      </HScroll>
      <View style={{ gap: spacing.sm }}>
        <SkeletonLine variant="overline" width={120} />
        <View style={card}>
          {Array.from({ length: rows }, (_, i) => (
            <View key={i}>
              {i > 0 ? <Divider inset="lg" /> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, minHeight: 56 }}>
                <View style={{ flex: 1 }}>
                  <SkeletonLine variant="bodyStrong" width={i % 2 ? '60%' : '80%'} />
                </View>
                <Skeleton width={20} height={20} radius="xs" />
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

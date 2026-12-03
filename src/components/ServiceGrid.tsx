import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Icon, PressableScale, Skeleton, SkeletonLine, Tag, Text, useTheme, wordFit } from '@/design-system';
import { StaggerItem } from '@/motion';

import { iconFor } from './icon-map';

export type ServiceTileProps = {
  title: string;
  subtitle?: string;
  icon?: LucideIcon | string;
  // An illustration; switches the tile to the compact, centred art layout used on Home.
  art?: ReactNode;
  artSize?: number;
  badge?: string;
  onPress: () => void;
  layout?: 'tile' | 'row';
};

function ArtTile({ title, art, artSize = 56, badge, onPress }: Pick<ServiceTileProps, 'title' | 'art' | 'artSize' | 'badge' | 'onPress'>) {
  const { colors, spacing, radius } = useTheme();
  const box = artSize + spacing.md;
  return (
    <PressableScale
      radius={radius.lg}
      onPress={onPress}
      scaleTo={0.92}
      accessibilityLabel={badge ? `${title}, ${badge}` : title}
      style={{ alignSelf: 'stretch' }}
      // Bottom padding keeps the label clear of the rounded press clip, which cut its first and last glyph.
      contentStyle={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm, paddingBottom: spacing.sm, paddingHorizontal: spacing.xxs }}
    >
      <View style={{ width: box, height: box, borderRadius: radius.lg, backgroundColor: colors.peachSoft, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
        {art}
        {badge ? (
          <View style={{ position: 'absolute', top: -spacing.sm, end: -spacing.sm, maxWidth: box + spacing.sm, paddingHorizontal: spacing.xs + 2, paddingVertical: spacing.xxs, borderRadius: radius.pill, backgroundColor: colors.successFill }}>
            <Text variant="caption" weight="bold" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} maxFontSizeMultiplier={1.2} style={{ color: colors.onSuccess }}>
              {badge}
            </Text>
          </View>
        ) : null}
      </View>
      <Text variant="footnote" weight="semibold" align="center" {...wordFit(title)} maxFontSizeMultiplier={1.3} style={{ alignSelf: 'stretch' }}>
        {title}
      </Text>
    </PressableScale>
  );
}

export function ServiceTile({ title, subtitle, icon = 'package', art, artSize, badge, onPress, layout = 'tile' }: ServiceTileProps) {
  const { colors, spacing, radius, isDark, shadow } = useTheme();
  if (art) return <ArtTile title={title} art={art} artSize={artSize} badge={badge} onPress={onPress} />;
  const row = layout === 'row';
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      scaleTo={0.95}
      style={{ flex: 1 }}
      contentStyle={{
        flex: 1,
        flexDirection: row ? 'row' : 'column',
        alignItems: row ? 'center' : 'flex-start',
        gap: spacing.md,
        padding: spacing.lg,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: isDark ? 1 : 0,
        borderColor: colors.line,
        minHeight: row ? 72 : 116,
        ...(isDark ? {} : shadow('sm')),
      }}
    >
      <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' }}>
        <Icon icon={iconFor(icon)} size="lg" color="primary" />
      </View>
      <View style={{ flex: row ? 1 : undefined, gap: 2 }}>
        <Text variant="bodyStrong" {...wordFit(title)}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="footnote" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {badge ? (
        <View style={row ? undefined : { position: 'absolute', top: spacing.md, end: spacing.md }}>
          <Tag label={badge} tone="success" />
        </View>
      ) : null}
    </PressableScale>
  );
}

export type ServiceGridItem = { id: string; title: string; subtitle?: string; icon?: LucideIcon | string; badge?: string };

export type ServiceGridProps<T extends ServiceGridItem> = {
  items: readonly T[];
  onPress: (item: T) => void;
  columns?: 2 | 3 | 4;
  // Renders an illustration per item at the given size; tiles then use the compact art layout.
  art?: (item: T, size: number) => ReactNode;
};

const ART_SIZE = 56;

export function ServiceGrid<T extends ServiceGridItem>({ items, onPress, columns = 3, art }: ServiceGridProps<T>) {
  const { spacing } = useTheme();
  const rows: T[][] = [];
  items.forEach((item, i) => {
    if (i % columns === 0) rows.push([]);
    rows[rows.length - 1].push(item);
  });
  return (
    <View style={{ gap: art ? spacing.lg : spacing.md }}>
      {rows.map((r, ri) => (
        <View key={r.map((x) => x.id).join()} style={{ flexDirection: 'row', gap: art ? 0 : spacing.md }}>
          {r.map((item, ci) => (
            <StaggerItem key={item.id} index={ri * columns + ci} preset={art ? 'zoom' : 'fadeUp'} style={{ flex: 1, alignItems: art ? 'center' : undefined }}>
              <ServiceTile
                title={item.title}
                subtitle={columns === 2 ? item.subtitle : undefined}
                icon={item.icon}
                art={art?.(item, ART_SIZE)}
                artSize={ART_SIZE}
                badge={item.badge}
                onPress={() => onPress(item)}
              />
            </StaggerItem>
          ))}
          {Array.from({ length: columns - r.length }, (_, k) => (
            <View key={`pad-${k}`} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}

// Loading twin of the art-layout ServiceGrid: same columns, row gap, art box and caption line.
export function ServiceGridSkeleton({ count = 8, columns = 4 }: { count?: number; columns?: 2 | 3 | 4 }) {
  const { spacing, radius } = useTheme();
  const box = ART_SIZE + spacing.md;
  const rows = Math.ceil(count / columns);
  return (
    <View style={{ gap: spacing.lg }} accessibilityLabel="Loading services" accessibilityRole="progressbar" testID="service-grid-skeleton">
      {Array.from({ length: rows }, (_, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {Array.from({ length: columns }, (_, c) =>
            r * columns + c < count ? (
              <View key={c} style={{ flex: 1, alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm, paddingHorizontal: spacing.xxs }}>
                <Skeleton width={box} height={box} radius={radius.lg} />
                <SkeletonLine variant="footnote" width="70%" align="center" />
              </View>
            ) : (
              <View key={c} style={{ flex: 1 }} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

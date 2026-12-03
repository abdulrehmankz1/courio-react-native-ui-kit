import type { LucideIcon } from 'lucide-react-native';
import { ChevronRight } from 'lucide-react-native';
import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '../theme';
import type { ThemeColors } from '../create-theme';
import { layout, spacing } from '../tokens';
import { Divider } from './Divider';
import { Icon } from './Icon';
import { IconLabel } from './IconLabel';
import { GroupCornersContext, groupCorners, useGroupCorners } from './press-shape';
import { PRESS_GUARD_MS, PressableScale } from './PressableScale';
import { ButtonSkeleton } from './Button';
import { TagSkeleton } from './Chip';
import { Skeleton, SkeletonLine } from './Skeleton';
import { Text } from './Text';

export type ListRowProps = {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  iconColor?: keyof ThemeColors;
  left?: ReactNode;
  right?: ReactNode;
  value?: string;
  chevron?: boolean;
  destructive?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityHint?: string;
  // Selection rows (pickers): announced as selected, never by the check icon alone.
  selected?: boolean;
};

// Row box shared by ListRow and ListRowSkeleton.
export const LIST_ROW = { icon: 36, gap: 'md', touchExtra: 12, paddingX: 'lg', paddingY: 'md' } as const;

function useRowFrame() {
  const { layout: touch } = useTheme();
  return { flexDirection: 'row', alignItems: 'center', gap: spacing[LIST_ROW.gap], minHeight: touch.minTouch + LIST_ROW.touchExtra, paddingHorizontal: spacing[LIST_ROW.paddingX], paddingVertical: spacing[LIST_ROW.paddingY] } as const;
}

export function ListRow({ title, subtitle, icon, iconColor, left, right, value, chevron, destructive, onPress, disabled, accessibilityHint, selected }: ListRowProps) {
  const { colors, radius } = useTheme();
  const rowFrame = useRowFrame();
  const corners = useGroupCorners();
  const showChevron = chevron ?? (!!onPress && !right);
  const body = (
    // audit-icons-ignore: the trailing chevron is edge-aligned, not inline with the title
    <View style={rowFrame}>
      {left ??
        (icon ? (
          <View style={{ width: LIST_ROW.icon, height: LIST_ROW.icon, borderRadius: radius.sm, backgroundColor: destructive ? colors.dangerSoft : colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon icon={icon} size="md" color={destructive ? 'danger' : (iconColor ?? 'primary')} />
          </View>
        ) : null)}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" color={destructive ? 'danger' : 'text'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="subhead" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <IconLabel label={value} variant="callout" color="textMuted" iconColor="textSubtle" trailingIcon={showChevron && !right ? ChevronRight : undefined} numberOfLines={1} style={{ maxWidth: '45%' }} />
      ) : null}
      {right}
      {showChevron && (right || !value) ? <Icon icon={ChevronRight} size="md" color="textSubtle" /> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <PressableScale onPress={onPress} disabled={disabled} radius={corners ?? 0} focusInset={!!corners} scaleTo={1} pressGuardMs={PRESS_GUARD_MS} haptic="selection" accessibilityLabel={[title, subtitle, value].filter(Boolean).join(', ')} accessibilityHint={accessibilityHint} accessibilityState={{ disabled: !!disabled, selected: selected === undefined ? undefined : selected }}>
      {body}
    </PressableScale>
  );
}

// What sits at the row's right edge once loaded, so the skeleton keeps the same height and width.
export type ListRowTrailing = 'value' | 'tag' | 'button';

export type ListRowSkeletonProps = { icon?: boolean; subtitle?: boolean; value?: boolean; trailing?: ListRowTrailing; subtitleLines?: number; leading?: number };

// Loading twin of ListRow: same box, icon tile, line heights and right-hand slot.
export function ListRowSkeleton({ icon = true, subtitle = true, value = false, trailing = value ? 'value' : undefined, subtitleLines = 1, leading }: ListRowSkeletonProps) {
  const { radius } = useTheme();
  const rowFrame = useRowFrame();
  return (
    <View style={rowFrame} testID="list-row-skeleton">
      {leading ? <Skeleton circle={leading} /> : icon ? <Skeleton width={LIST_ROW.icon} height={LIST_ROW.icon} radius={radius.sm} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <SkeletonLine variant="bodyStrong" width="60%" />
        {subtitle ? subtitleLines > 1 ? <SkeletonLine variant="subhead" lines={subtitleLines} lastWidth="45%" /> : <SkeletonLine variant="subhead" width="40%" /> : null}
      </View>
      {trailing === 'value' ? <SkeletonLine variant="callout" width={56} /> : null}
      {trailing === 'tag' ? <TagSkeleton width={72} /> : null}
      {trailing === 'button' ? <ButtonSkeleton size="sm" width={80} /> : null}
    </View>
  );
}

// The uppercase caption above a group or section; flush with the content edge (no extra inset).
export function SectionLabel({ children, right }: { children: string; right?: ReactNode }) {
  const { spacing } = useTheme();
  const label = (
    <Text variant="overline" color="textSubtle" uppercase accessibilityRole="header" style={right ? { flex: 1 } : undefined}>
      {children}
    </Text>
  );
  if (!right) return label;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      {label}
      {right}
    </View>
  );
}

export type ListGroupProps = { title?: string; footer?: string; children: ReactNode; inset?: boolean };

export function ListGroup({ title, footer, children, inset = true }: ListGroupProps) {
  const { colors, spacing, radius, isDark, shadow } = useTheme();
  const items = Children.toArray(children).filter(isValidElement);
  const r = inset ? radius.lg : 0;
  return (
    <View style={{ gap: spacing.sm }}>
      {title ? (
        <SectionLabel>{title}</SectionLabel>
      ) : null}
      <View style={{ borderRadius: r, backgroundColor: colors.surface, ...(isDark ? {} : shadow('sm')) }}>
        <View style={{ borderRadius: r, borderWidth: isDark ? layout.borderWidth : 0, borderColor: colors.line, overflow: 'hidden' }}>
          {items.map((child, i) => (
            <Fragment key={child.key ?? i}>
              {i > 0 ? <Divider inset={spacing.lg} /> : null}
              <GroupCornersContext.Provider value={groupCorners(r, i === 0, i === items.length - 1)}>{child}</GroupCornersContext.Provider>
            </Fragment>
          ))}
        </View>
      </View>
      {footer ? (
        <Text variant="footnote" color="textSubtle">
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

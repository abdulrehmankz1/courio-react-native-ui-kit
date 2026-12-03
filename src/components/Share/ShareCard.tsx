import type { ReactNode, Ref } from 'react';
import { View } from 'react-native';

import { Divider, Tag, Text, ThemeScope, useTheme, type Tone } from '@/design-system';
import { Logo, LogoLockup } from '@/illustrations';

import { RouteStops } from '../OrderCard';
import { Barcode } from './Barcode';
import type { ShareTarget } from './share-target';

export const SHARE_CARD_WIDTH = 360;

export type ShareCardLine = { label: string; value: string; strong?: boolean; tone?: 'success' };

export type ShareCardProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  status?: { label: string; tone: Tone };
  meta?: readonly { label: string; value: string }[];
  lines?: readonly ShareCardLine[];
  route?: { from: string; to: string; fromCaption?: string; toCaption?: string };
  code?: string;
  codeCaption?: string;
  footnote?: string;
  children?: ReactNode;
};

function Line({ label, value, strong, tone }: ShareCardLine) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: spacing.md }}>
      <Text variant={strong ? 'headline' : 'subhead'} color={strong ? 'text' : 'textMuted'} style={{ flex: 1 }}>
        {label}
      </Text>
      <Text variant={strong ? 'title2' : 'bodyStrong'} color={tone ?? 'text'} tabular>
        {value}
      </Text>
    </View>
  );
}

// The branded card that becomes the shared PNG; render it inside ShareCapture so it is always light.
export function ShareCard({ eyebrow, title, subtitle, status, meta, lines, route, code, codeCaption, footnote, children }: ShareCardProps) {
  const { colors, spacing, radius, layout, illustration } = useTheme();
  return (
    <View style={{ width: SHARE_CARD_WIDTH, padding: spacing.lg, backgroundColor: colors.peach }}>
      <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: layout.borderWidth, borderColor: colors.line, padding: spacing.xl, gap: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <LogoLockup width={104} palette={illustration} />
          {status ? <Tag label={status.label} tone={status.tone} /> : null}
        </View>
        <View style={{ gap: spacing.xs }}>
          <Text variant="overline" color="primary" uppercase>
            {eyebrow}
          </Text>
          <Text variant="title2">{title}</Text>
          {subtitle ? (
            <Text variant="subhead" color="textMuted">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {children}
        {meta?.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md, columnGap: spacing.lg }}>
            {meta.map((m) => (
              <View key={m.label} style={{ minWidth: 120, flex: 1, gap: 2 }}>
                <Text variant="caption" color="textSubtle" uppercase>
                  {m.label}
                </Text>
                <Text variant="callout" weight="semibold">
                  {m.value}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
        {lines?.length ? (
          <View style={{ gap: spacing.sm }}>
            <Divider />
            {lines.map((l) => (
              <Line key={l.label} {...l} />
            ))}
          </View>
        ) : null}
        {route ? <RouteStops {...route} /> : null}
        {code ? <Barcode code={code} caption={codeCaption} /> : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingTop: spacing.md }}>
        <Logo size={18} palette={illustration} />
        <Text variant="footnote" weight="semibold" color="textMuted">
          {footnote ?? 'Courio · Deliveries made simple'}
        </Text>
      </View>
    </View>
  );
}

// Keeps the card mounted off-screen in the light theme so it can be captured at any time.
export function ShareCapture({ ref, children }: { ref: Ref<ShareTarget>; children: ReactNode }) {
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: -10_000, width: SHARE_CARD_WIDTH }}>
      <ThemeScope scheme="light">
        <View ref={ref} collapsable={false}>
          {children}
        </View>
      </ThemeScope>
    </View>
  );
}

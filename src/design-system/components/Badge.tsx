import type { LucideIcon } from 'lucide-react-native';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react-native';
import { View } from 'react-native';

import { useTheme } from '../theme';
import { Text } from './Text';

export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

// Shape that carries a status meaning beside its colour (status icons setting, toasts, alerts).
export const toneIcons: Partial<Record<Tone, LucideIcon>> = { success: CircleCheck, warning: TriangleAlert, danger: CircleAlert, info: Info };

// The status word screen readers hear when a tone has no visible label of its own.
export function useToneColors(tone: Tone) {
  const { colors } = useTheme();
  const map = {
    primary: { solid: colors.primaryFill, soft: colors.primarySoft, fg: colors.primaryText, on: colors.onPrimary },
    success: { solid: colors.successFill, soft: colors.successSoft, fg: colors.successText, on: colors.onSuccess },
    warning: { solid: colors.warningFill, soft: colors.warningSoft, fg: colors.warningText, on: colors.onWarning },
    danger: { solid: colors.dangerFill, soft: colors.dangerSoft, fg: colors.dangerText, on: colors.onDanger },
    info: { solid: colors.infoFill, soft: colors.infoSoft, fg: colors.infoText, on: colors.onInfo },
    neutral: { solid: colors.textMuted, soft: colors.sunken, fg: colors.textMuted, on: colors.surface },
  } as const;
  return map[tone];
}

export type BadgeProps = { count?: number; dot?: boolean; tone?: Tone; max?: number };

export function Badge({ count, dot, tone = 'danger', max = 99 }: BadgeProps) {
  const { colors } = useTheme();
  const t = useToneColors(tone);
  if (dot || count === undefined) {
    return <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.solid, borderWidth: 2, borderColor: colors.surface }} />;
  }
  const label = count > max ? `${max}+` : String(count);
  return (
    <View
      accessibilityLabel={`${count} new`}
      style={{ minWidth: 18, height: 18, paddingHorizontal: 5, borderRadius: 9, backgroundColor: t.solid, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.surface }}
    >
      <Text variant="caption" style={{ color: t.on, fontSize: 10, lineHeight: 12 }} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </View>
  );
}

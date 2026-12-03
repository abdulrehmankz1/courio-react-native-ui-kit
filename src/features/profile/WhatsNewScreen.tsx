import Constants from 'expo-constants';
import { View } from 'react-native';

import { Screen, Tag, Text, useTheme, type Tone } from '@/design-system';
import { StaggerItem } from '@/motion';
import { formatDate } from '@/services';

import { releases, type ChangeKind } from './data';

const kindTone: Record<ChangeKind, Tone> = { new: 'primary', improved: 'neutral', fixed: 'neutral' };
const kindLabel: Record<ChangeKind, string> = { new: 'New', improved: 'Improved', fixed: 'Fixed' };

export function WhatsNewScreen() {
  const installed = Constants.expoConfig?.version ?? '1.0.0';
  const { colors, spacing, radius, isDark, shadow } = useTheme();
  return (
    <Screen header={{ title: "What’s new", variant: 'large', back: true }} gap="xl">
      {releases.map((r, i) => (
        <StaggerItem key={r.version} index={i} style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ alignItems: 'center', width: 14, paddingTop: 6 }}>
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: i === 0 ? colors.primaryStrong : colors.surface, borderWidth: 3, borderColor: i === 0 ? colors.primaryStrong : colors.lineStrong }} />
            {i < releases.length - 1 ? <View style={{ flex: 1, width: 2, marginTop: 4, backgroundColor: colors.line }} /> : null}
          </View>
          <View style={{ flex: 1, gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: colors.surface, borderWidth: isDark ? 1 : 0, borderColor: colors.line, ...(isDark ? {} : shadow('sm')) }}>
            <View style={{ gap: spacing.xs }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm }}>
                <Text variant="overline" color="textSubtle" uppercase>
                  Version {r.version} · {formatDate(r.date, { year: true })}
                </Text>
                {i === 0 ? <Tag label="Latest" tone="success" /> : r.version === installed ? <Tag label="Installed" tone="neutral" /> : null}
              </View>
              <Text variant="title2">{r.title}</Text>
              <Text variant="subhead" color="textMuted">
                {r.summary}
              </Text>
            </View>
            <View style={{ gap: spacing.md }}>
              {r.changes.map((c) => (
                <View key={c.text} style={{ gap: spacing.xs }}>
                  <Tag label={kindLabel[c.kind]} tone={kindTone[c.kind]} />
                  <Text variant="callout">{c.text}</Text>
                </View>
              ))}
            </View>
          </View>
        </StaggerItem>
      ))}
    </Screen>
  );
}

import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { mix } from '../color';
import { useTheme } from '../theme';
import { layout } from '../tokens';
import { Text } from './Text';

export type AvatarStatus = 'online' | 'busy' | 'offline';

export type AvatarProps = {
  name: string;
  uri?: string;
  size?: keyof typeof layout.avatarSize | number;
  status?: AvatarStatus;
  ring?: boolean;
  // Custom artwork filling the circle (e.g. an illustrated avatar), in place of the photo or initials.
  art?: ReactNode;
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

export function Avatar({ name, uri, size = 'md', status, ring, art }: AvatarProps) {
  const { colors, isDark } = useTheme();
  const d = typeof size === 'number' ? size : layout.avatarSize[size];
  const seed = name.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const tints = [colors.primaryText, colors.infoText, colors.successText, colors.warningText, colors.textMuted];
  const tint = tints[seed % tints.length];
  const bg = mix(tint, colors.surface, isDark ? 0.7 : 0.82);
  const dot = Math.max(10, d * 0.26);
  const statusColor = { online: colors.success, busy: colors.warning, offline: colors.textSubtle };
  return (
    <View accessibilityRole="image" accessibilityLabel={name} style={{ width: d, height: d }}>
      <View
        style={{
          width: d,
          height: d,
          borderRadius: d / 2,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          borderWidth: ring ? 2 : 0,
          borderColor: colors.surface,
        }}
      >
        {art ?? (uri ? (
          <Image source={{ uri }} style={{ width: d, height: d }} contentFit="cover" transition={200} />
        ) : (
          <Text weight="bold" style={{ color: tint, fontSize: d * 0.38, lineHeight: d * 0.46 }} maxFontSizeMultiplier={1}>
            {initialsOf(name)}
          </Text>
        ))}
      </View>
      {status ? (
        <View
          style={{
            position: 'absolute',
            end: 0,
            bottom: 0,
            width: dot,
            height: dot,
            borderRadius: dot / 2,
            backgroundColor: statusColor[status],
            borderWidth: 2,
            borderColor: colors.surface,
          }}
        />
      ) : null}
    </View>
  );
}

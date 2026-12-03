import type { LucideIcon } from 'lucide-react-native';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import type { ThemeColors } from '../create-theme';
import { layout, opacity } from '../tokens';
import { Badge } from './Badge';
import { disabledColors } from './Button';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

export type IconButtonVariant = 'plain' | 'tonal' | 'filled' | 'surface' | 'outline';

export type IconButtonProps = {
  icon: LucideIcon;
  label: string;
  onPress?: () => void;
  variant?: IconButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  color?: keyof ThemeColors;
  badge?: number | boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const dims = { sm: 36, md: 44, lg: 52 } as const;

export function IconButton({ icon, label, onPress, variant = 'plain', size = 'md', color, badge, disabled, style }: IconButtonProps) {
  const { colors, shadow, isDark } = useTheme();
  const neutralOff = !!disabled && (variant === 'filled' || variant === 'tonal');
  const bg = neutralOff ? disabledColors(colors, isDark).bg : { plain: 'transparent', tonal: colors.primarySoft, filled: colors.primaryFill, surface: colors.surface, outline: 'transparent' }[variant];
  const fg = neutralOff ? 'textSubtle' : (color ?? (variant === 'filled' ? 'onPrimary' : variant === 'tonal' ? 'primary' : 'text'));
  const d = dims[size];
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={badge ? `${label}, ${typeof badge === 'number' ? `${badge} new` : 'new'}` : label}
      haptic="selection"
      scaleTo={0.9}
      radius={d / 2}
      hitSlop={d < layout.minTouch ? (layout.minTouch - d) / 2 + 4 : 4}
      style={[{ opacity: disabled && !neutralOff ? opacity.disabled : 1 }, style]}
      contentStyle={{
        width: d,
        height: d,
        borderRadius: d / 2,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: variant === 'outline' ? layout.borderWidth : 0,
        borderColor: colors.line,
        overflow: variant === 'plain' ? 'visible' : 'hidden',
        ...(variant === 'surface' ? shadow('sm') : {}),
      }}
    >
      <Icon icon={icon} size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md'} color={fg} />
      {badge ? (
        <View style={{ position: 'absolute', top: 4, end: 4 }} pointerEvents="none">
          <Badge count={typeof badge === 'number' ? badge : undefined} dot={badge === true} />
        </View>
      ) : null}
    </PressableScale>
  );
}

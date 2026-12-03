import type { LucideIcon } from 'lucide-react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { useEffect, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { I18nManager, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { announce } from '@/accessibility/announce';
import { useShake, useTimingValue } from '@/motion';

import { useIsRTL } from '../direction';
import { isIOS, webInputReset } from '../platform';
import { FONT_METRICS, textPlatformStyle, useTextMetrics } from '../text-metrics';
import { useTheme } from '../theme';
import { boldWeight, fontFamily, layout, opacity, typography } from '../tokens';
import { Icon } from './Icon';
import { PressableSurface } from './PressableSurface';
import { Text } from './Text';

export type InputProps = Omit<TextInputProps, 'style' | 'editable'> & {
  label?: string;
  leftIcon?: LucideIcon;
  // Custom leading content (e.g. a country-code button), shown before `leftIcon`.
  left?: ReactNode;
  right?: ReactNode;
  error?: string;
  // Change it (e.g. a submit counter) to shake again when the same error repeats.
  shakeKey?: number | string;
  helper?: string;
  secure?: boolean;
  disabled?: boolean;
  multiline?: boolean;
  // Shows a "used/max" counter when `maxLength` is set.
  counter?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function Input({ label, leftIcon, left, right, error, shakeKey, helper, secure, disabled, multiline, counter, onFocus, onBlur, ref, accessibilityLabel, accessibilityHint, ...rest }: InputProps) {
  const { colors, spacing, radius, textScale, maxFontScale, boldText } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const rtl = useIsRTL();
  const { animatedStyle: shakeStyle, shake } = useShake();
  const f = useTimingValue(focused ? 1 : 0, 'fast');
  const e = useTimingValue(error ? 1 : 0, 'fast');
  const metrics = useTextMetrics('body', 'medium');
  // TextInput has no lineHeight, so its first line is the font's ascender–descender box.
  const firstLine = (metrics.fontSize * metrics.scale * (FONT_METRICS.ascender - FONT_METRICS.descender)) / FONT_METRICS.unitsPerEm;
  const optical = multiline ? { marginTop: (firstLine - metrics.iconSize) / 2 + metrics.iconOffset } : { transform: [{ translateY: metrics.iconOffset }] };

  useEffect(() => {
    if (error) shake();
  }, [error, shake, shakeKey]);

  // Android speaks the error through its live region; VoiceOver needs an explicit announcement.
  useEffect(() => {
    if (error && isIOS) announce(label ? `${label}: ${error}` : error, { priority: 'high' });
  }, [error, label, shakeKey]);

  const field = useAnimatedStyle(() => {
    const border = interpolateColor(f.value, [0, 1], [colors.control, colors.primaryStrong]);
    return {
      borderColor: interpolateColor(e.value, [0, 1], [border, colors.danger]),
      backgroundColor: interpolateColor(f.value, [0, 1], [colors.sunken, colors.surface]),
    };
  });
  const activeIcon = useAnimatedStyle(() => ({ opacity: f.value }));
  const idleIcon = useAnimatedStyle(() => ({ opacity: 1 - f.value }));

  const t = typography.body;
  const showCount = !!counter && rest.maxLength !== undefined;
  const count = rest.value?.length ?? 0;
  return (
    <Animated.View style={[{ gap: spacing.xs + 2, opacity: disabled ? opacity.disabled : 1 }, shakeStyle]}>
      {label ? (
        <Text variant="subhead" weight="semibold" color="text">
          {label}
        </Text>
      ) : null}
      <Animated.View
        style={[
          {
            flexDirection: 'row',
            alignItems: multiline ? 'flex-start' : 'center',
            minHeight: multiline ? 112 : layout.inputHeight,
            borderRadius: multiline ? radius.md : radius.pill,
            borderWidth: layout.focusRingWidth,
            paddingHorizontal: spacing.lg,
            paddingVertical: multiline ? spacing.md : 0,
            gap: spacing.md,
          },
          field,
        ]}
      >
        {left}
        {leftIcon ? (
          <View style={[{ width: metrics.iconSize, height: metrics.iconSize }, optical]}>
            <Animated.View style={[{ position: 'absolute' }, idleIcon]}>
              <Icon icon={leftIcon} size={metrics.iconSize} color={error ? 'danger' : 'textSubtle'} />
            </Animated.View>
            <Animated.View style={[{ position: 'absolute' }, activeIcon]}>
              <Icon icon={leftIcon} size={metrics.iconSize} color={error ? 'danger' : 'primary'} />
            </Animated.View>
          </View>
        ) : null}
        <TextInput
          ref={ref}
          {...rest}
          multiline={multiline}
          editable={!disabled}
          secureTextEntry={secure && hidden}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.primaryStrong}
          cursorColor={colors.primaryStrong}
          maxFontSizeMultiplier={maxFontScale}
          accessibilityLabel={accessibilityLabel ?? label ?? rest.placeholder}
          accessibilityHint={[error, accessibilityHint ?? helper].filter(Boolean).join('. ') || undefined}
          onFocus={(ev) => {
            setFocused(true);
            onFocus?.(ev);
          }}
          onBlur={(ev) => {
            setFocused(false);
            onBlur?.(ev);
          }}
          style={{
            flex: 1,
            alignSelf: 'stretch',
            color: colors.text,
            fontFamily: fontFamily[boldText ? boldWeight.medium : 'medium'],
            fontSize: t.fontSize * textScale,
            paddingVertical: multiline ? 0 : spacing.md,
            ...textPlatformStyle,
            textAlignVertical: multiline ? 'top' : 'center',
            // Native RTL already right-aligns; only the style-mirrored layout (Expo Go, web) needs it.
            ...(rtl && !I18nManager.isRTL ? { textAlign: 'right' as const } : null),
            // Phone numbers are always read left to right, even in an RTL layout.
            ...(rest.keyboardType === 'phone-pad' ? { writingDirection: 'ltr' as const } : null),
            ...webInputReset,
          }}
        />
        {secure ? (
          <PressableSurface
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            haptic="selection"
            scaleTo={0.9}
            radius={radius.pill}
            hitSlop={12}
            onPress={() => setHidden((h) => !h)}
            style={optical}
            contentStyle={{ padding: spacing.xs }}
          >
            <Icon icon={hidden ? Eye : EyeOff} size={metrics.iconSize} color="textMuted" />
          </PressableSurface>
        ) : null}
        {right}
      </Animated.View>
      {error || helper || showCount ? (
        <View style={{ flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.xs }}>
          <Text
            variant="footnote"
            color={error ? 'danger' : 'textMuted'}
            accessibilityRole={error ? 'alert' : undefined}
            accessibilityLiveRegion={error ? 'assertive' : 'none'}
            style={{ flex: 1 }}
          >
            {error ?? helper ?? ''}
          </Text>
          {showCount ? (
            <Text variant="footnote" color={count >= (rest.maxLength ?? 0) ? 'warning' : 'textSubtle'} tabular accessibilityLabel={`${count} of ${rest.maxLength} characters`}>
              {count}/{rest.maxLength}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Animated.View>
  );
}

import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BottomTabBarHeightCallbackContext, type BottomTabBarProps } from 'expo-router/js-tabs';
import type { LucideIcon } from 'lucide-react-native';
import { House, Package, Plus, UserRound, Wallet } from 'lucide-react-native';
import { useContext, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Icon, isAndroid, isIOS, PressableScale, TAB_BAR_RAISE, Text, useKeyboardVisible, useTheme } from '@/design-system';
import { useT } from '@/i18n';
import { haptic, useSpringValue, useTimingValue } from '@/motion';

const ICONS: Record<string, LucideIcon> = { home: House, orders: Package, wallet: Wallet, profile: UserRound };
const BAR_H = 58;

type ItemProps = { label: string; icon: LucideIcon; focused: boolean; onPress: () => void; onLongPress: () => void; accessibilityLabel?: string };

function TabItem({ label, icon, focused, onPress, onLongPress, accessibilityLabel }: ItemProps) {
  const { colors, radius } = useTheme();
  const t = useSpringValue(focused ? 1 : 0, 'indicator');
  const pill = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scaleX: interpolate(t.value, [0, 1], [0.4, 1]) }] }));
  const glyph = useAnimatedStyle(() => ({ transform: [{ scale: isAndroid ? 1 : interpolate(t.value, [0, 0.5, 1], [1, 1.12, 1]) }] }));
  return (
    <PressableScale
      haptic={false}
      scaleTo={0.94}
      radius={radius.lg}
      style={{ flex: 1 }}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      onLongPress={onLongPress}
      contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: isAndroid ? 4 : 3, minHeight: BAR_H }}
    >
      <View style={{ width: 60, height: 30, alignItems: 'center', justifyContent: 'center' }}>
        {isAndroid ? <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: radius.pill, backgroundColor: colors.primarySoft }, pill]} /> : null}
        <Animated.View style={glyph}>
          <Icon icon={icon} size={isAndroid ? 22 : 24} color={focused ? 'primary' : 'textSubtle'} strokeWidth={focused ? 2.4 : 2} />
        </Animated.View>
      </View>
      <Text variant="caption" weight={focused ? 'bold' : 'semibold'} color={focused ? (isAndroid ? 'text' : 'primary') : 'textSubtle'} maxFontSizeMultiplier={1.2} numberOfLines={1}>
        {label}
      </Text>
    </PressableScale>
  );
}

function SendButton() {
  const { colors, shadow } = useTheme();
  const t = useT();
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <PressableScale
        accessibilityLabel={t('tab.sendParcel')}
        haptic="medium"
        scaleTo={0.9}
        onPress={() => router.push('/send')}
        style={{ marginTop: -TAB_BAR_RAISE, borderRadius: 32, ...shadow('lg') }}
        contentStyle={{ width: 60, height: 60, borderRadius: 30, overflow: 'hidden', borderWidth: 4, borderColor: colors.canvas }}
      >
        <LinearGradient colors={colors.gradientPrimary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Icon icon={Plus} size={26} color="onPrimary" strokeWidth={2.6} />
        </LinearGradient>
      </PressableScale>
      <Text variant="caption" weight="bold" color="primary" style={{ marginTop: 3 }} maxFontSizeMultiplier={1.2}>
        {t('tab.send')}
      </Text>
    </View>
  );
}

export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { colors, isDark, zIndex } = useTheme();
  const onHeightChange = useContext(BottomTabBarHeightCallbackContext);
  const keyboard = useKeyboardVisible();
  const hidden = useTimingValue(keyboard ? 1 : 0, 'fast');
  const height = BAR_H + Math.max(insets.bottom, 8);
  useEffect(() => onHeightChange?.(height), [height, onHeightChange]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: hidden.value * (height + 40) }] }));

  const items = state.routes.map((route, index) => {
    const { options } = descriptors[route.key];
    const focused = index === state.index;
    const label = typeof options.tabBarLabel === 'string' ? options.tabBarLabel : (options.title ?? route.name);
    return (
      <TabItem
        key={route.key}
        label={label}
        icon={ICONS[route.name] ?? House}
        focused={focused}
        accessibilityLabel={options.tabBarAccessibilityLabel}
        onPress={() => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            haptic('selection');
            navigateToTab(route.key);
          }
        }}
        onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
      />
    );
  });
  const mid = Math.ceil(items.length / 2);

  return (
    <Animated.View
      accessibilityRole="tablist"
      style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, height, zIndex: zIndex.tabBar }, slide]}
    >
      {isIOS ? (
        <BlurView tint={isDark ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'} intensity={90} style={StyleSheet.absoluteFill} />
      ) : null}
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: isIOS ? colors.tabBar : colors.surface, borderTopWidth: isIOS ? StyleSheet.hairlineWidth : 0, borderTopColor: colors.lineStrong },
        ]}
      />
      <View style={{ flexDirection: 'row', paddingBottom: Math.max(insets.bottom, 8), paddingHorizontal: 4 }}>
        {items.slice(0, mid)}
        <SendButton />
        {items.slice(mid)}
      </View>
    </Animated.View>
  );
}

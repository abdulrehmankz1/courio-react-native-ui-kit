import type { LucideIcon } from 'lucide-react-native';
import { Bell, CircleAlert, CircleCheck, Hourglass, Info, TriangleAlert } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp, FadeOutDown, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { announce } from '@/accessibility/announce';
import { useA11y } from '@/accessibility/use-a11y';
import { visualAlert } from '@/accessibility/visual-alerts';
import { feedback } from '@/audio';
import { haptic, springs, useMotionOrNone, useReduceMotionMode } from '@/motion';

import { isAndroid } from '../platform';
import { useTheme } from '../theme';
import { layout, zIndex } from '../tokens';
import { useToneColors } from './Badge';
import { IconLabel } from './IconLabel';
import { PressableSurface } from './PressableSurface';
import { Text } from './Text';

export type ToastTone = 'default' | 'success' | 'error' | 'warning' | 'info';

export type ToastOptions = {
  title: string;
  message?: string;
  tone?: ToastTone;
  icon?: LucideIcon;
  duration?: number;
  action?: { label: string; onPress: () => void };
};

type ToastItem = ToastOptions & { id: number };

const useToastStore = create<{ current: ToastItem | null; queue: ToastItem[] }>(() => ({ current: null, queue: [] }));

let seq = 0;

// Waiting toasts beyond this cap drop the oldest first, so a burst never replays stale messages.
export const TOAST_QUEUE_LIMIT = 3;

const advance = () => {
  const { queue } = useToastStore.getState();
  useToastStore.setState({ current: queue[0] ?? null, queue: queue.slice(1) });
};

export const toast = {
  show(options: ToastOptions) {
    const item = { ...options, id: ++seq };
    const { current, queue } = useToastStore.getState();
    if (!current) useToastStore.setState({ current: item });
    else useToastStore.setState({ queue: [...queue.slice(-(TOAST_QUEUE_LIMIT - 1)), item] });
    // The toast is the visual message, so a sound cue only adds an edge flash under Visual alerts.
    if (item.tone === 'success') feedback.success({ visual: 'flash' });
    else if (item.tone === 'error') feedback.error({ visual: 'flash' });
    else if (item.tone === 'warning') {
      haptic('warning');
      visualAlert(item.title, { tone: 'warning', mode: 'flash' });
    }
    announce(toastSpeech(item), { priority: item.tone === 'error' || item.tone === 'warning' ? 'high' : 'default' });
    return item.id;
  },
  success: (title: string, message?: string) => toast.show({ title, message, tone: 'success' }),
  error: (title: string, message?: string) => toast.show({ title, message, tone: 'error' }),
  warning: (title: string, message?: string) => toast.show({ title, message, tone: 'warning' }),
  info: (title: string, message?: string) => toast.show({ title, message, tone: 'info' }),
  notify: (title: string, message?: string) => {
    const id = toast.show({ title, message, tone: 'info', icon: Bell });
    feedback.notify({ visual: 'flash' });
    return id;
  },
  comingSoon: (feature?: string) =>
    toast.show({ title: feature ? `${feature} is coming soon` : 'Coming soon', message: 'This is a demo action in the Courio kit.', tone: 'default', icon: Hourglass }),
  // Without an id it closes whatever is showing; with one it closes or unqueues only that toast.
  dismiss: (id?: number) => {
    const { current, queue } = useToastStore.getState();
    if (id === undefined || current?.id === id) advance();
    else useToastStore.setState({ queue: queue.filter((t) => t.id !== id) });
  },
};

// What a screen reader hears: title, message and the action it can take.
export function toastSpeech(item: Pick<ToastOptions, 'title' | 'message' | 'action'>) {
  const parts = [item.title, item.message, item.action ? `Action available: ${item.action.label}` : undefined];
  return parts.filter((p): p is string => !!p).map((p) => p.trim().replace(/[.!?]+$/, '')).join('. ');
}

// Screen reader and Simple mode users get longer to read a toast (and reach its action) before it closes.
export function toastDuration(item: Pick<ToastOptions, 'duration' | 'action'>, unhurried: boolean) {
  const base = item.duration ?? (item.action ? 4200 : 2800);
  return unhurried ? Math.max(base * 2, item.action ? 12000 : 7000) : base;
}

const toneIcon: Record<ToastTone, LucideIcon> = { default: Info, info: Info, success: CircleCheck, error: CircleAlert, warning: TriangleAlert };
const toneKey = { default: 'neutral', info: 'info', success: 'success', error: 'danger', warning: 'warning' } as const;

function ToastCard({ item }: { item: ToastItem }) {
  const { colors, spacing, radius, shadow, isDark } = useTheme();
  const tone = useToneColors(toneKey[item.tone ?? 'default']);
  const mode = useReduceMotionMode();
  const motion = useMotionOrNone();
  const { screenReader, simpleMode } = useA11y();
  const unhurried = screenReader || simpleMode;
  useEffect(() => {
    const t = setTimeout(() => toast.dismiss(item.id), toastDuration(item, unhurried));
    return () => clearTimeout(t);
  }, [item, unhurried]);
  const fromTop = !isAndroid;
  const entering = (fromTop ? FadeInUp : FadeInDown).springify().damping(springs.island.damping).stiffness(springs.island.stiffness).reduceMotion(mode);
  const exiting = (fromTop ? FadeOutUp : FadeOutDown).duration(200).reduceMotion(mode);
  const inverse = isAndroid;
  return (
    <Animated.View entering={motion(entering)} exiting={motion(exiting)} style={{ alignSelf: 'center', width: '100%', maxWidth: layout.maxContentWidth }}>
      <Pressable
        accessibilityRole="alert"
        accessibilityLabel={item.message ? `${item.title}. ${item.message}` : item.title}
        accessibilityHint="Double tap to dismiss"
        onPress={() => toast.dismiss(item.id)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.lg,
          borderRadius: inverse ? radius.sm : radius.lg,
          backgroundColor: inverse ? (isDark ? colors.elevated : colors.text) : colors.elevated,
          borderWidth: isDark ? layout.borderWidth : 0,
          borderColor: colors.line,
          ...shadow('lg'),
        }}
      >
        <IconLabel
          align="start"
          fill
          variant="callout"
          weight="bold"
          icon={item.icon ?? toneIcon[item.tone ?? 'default']}
          iconSize={layout.iconSize.md}
          iconTint={item.tone && item.tone !== 'default' ? tone.solid : inverse && !isDark ? colors.inversePrimary : colors.primaryStrong}
          gap="md"
          style={{ flex: 1 }}
          label={
            <>
              <Text variant="callout" weight="bold" style={inverse && !isDark ? { color: colors.surface } : undefined}>
                {item.title}
              </Text>
              {item.message ? (
                <Text variant="footnote" color="textMuted" style={inverse && !isDark ? { color: colors.textSubtle } : undefined}>
                  {item.message}
                </Text>
              ) : null}
            </>
          }
        />
        {item.action ? (
          <PressableSurface
            haptic={false}
            hitSlop={10}
            ripple={inverse && !isDark ? colors.rippleOnPrimary : true}
            contentStyle={{ minHeight: layout.minTouch, justifyContent: 'center', paddingHorizontal: spacing.sm, borderRadius: radius.pill }}
            onPress={() => {
              item.action?.onPress();
              toast.dismiss(item.id);
            }}
          >
            <Text variant="buttonSmall" color="primary" style={inverse && !isDark ? { color: colors.inversePrimary } : undefined}>
              {item.action.label}
            </Text>
          </PressableSurface>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

export function ToastHost({ bottomOffset = layout.tabBarHeight + 16 }: { bottomOffset?: number }) {
  const current = useToastStore((s) => s.current);
  const insets = useSafeAreaInsets();
  const { spacing } = useTheme();
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: spacing.lg,
        right: spacing.lg,
        zIndex: zIndex.toast,
        elevation: zIndex.toast,
        ...(isAndroid ? { bottom: insets.bottom + bottomOffset } : { top: insets.top + spacing.sm }),
      }}
    >
      {current ? <ToastCard key={current.id} item={current} /> : null}
    </View>
  );
}

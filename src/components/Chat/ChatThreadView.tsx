import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import type Animated from 'react-native-reanimated';

import { layout, Screen, Skeleton, SkeletonLine, useTextMetrics, useTheme, type HeaderProps } from '@/design-system';
import type { ChatAttachment, ChatMessage } from '@/services';

import { ChatBubble } from './ChatBubble';
import { ChatComposer } from './ChatComposer';
import { buildChatItems } from './chat-utils';
import { DaySeparator } from './DaySeparator';
import { QuickReplies } from './QuickReplies';
import { TypingIndicator } from './TypingIndicator';

export type ChatThreadViewProps = {
  header: HeaderProps;
  messages: readonly ChatMessage[];
  typing?: string | null;
  quickReplies?: readonly string[];
  onSend: (text: string, attachment?: ChatAttachment) => void;
  placeholder?: string;
  top?: ReactNode;
  disabled?: boolean;
};

export function ChatThreadView({ header, messages, typing, quickReplies = [], onSend, placeholder, top, disabled }: ChatThreadViewProps) {
  const { spacing } = useTheme();
  const scrollRef = useRef<Animated.ScrollView>(null);
  const items = useMemo(() => buildChatItems(messages), [messages]);
  const [initialItems] = useState(items.length);

  useEffect(() => {
    const t = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(t);
  }, [items.length, typing]);

  return (
    <Screen
      header={header}
      gap="none"
      scrollRef={scrollRef}
      footer={
        <View style={{ gap: spacing.sm }}>
          <QuickReplies replies={quickReplies} onPick={onSend} disabled={disabled} />
          <ChatComposer onSend={onSend} placeholder={placeholder} disabled={disabled} />
        </View>
      }
    >
      {top}
      <View accessibilityRole="list" style={{ paddingBottom: spacing.sm }}>
        {items.map((item, i) =>
          item.type === 'day' ? (
            <DaySeparator key={item.id} label={item.label} />
          ) : (
            <ChatBubble key={item.id} message={item.message} first={item.first} last={item.last} index={i < initialItems ? i : 0} />
          ),
        )}
        {typing ? <TypingIndicator name={typing} /> : null}
      </View>
    </Screen>
  );
}

// Bubble side and width for the loading thread; alternates like a real exchange.
const SKELETON_BUBBLES = [
  { mine: false, width: '62%', first: true },
  { mine: false, width: '44%', first: false },
  { mine: true, width: '56%', first: true },
  { mine: false, width: '70%', first: true },
  { mine: true, width: '38%', first: true },
] as const;

export type ChatThreadSkeletonProps = { header: HeaderProps; showName?: boolean; placeholder?: string };

// Loading twin of ChatThreadView: same Screen, intro block, bubbles and the composer footer.
export function ChatThreadSkeleton({ header, showName = true, placeholder }: ChatThreadSkeletonProps) {
  const { spacing, radius } = useTheme();
  const body = useTextMetrics('body').lineBox;
  return (
    <Screen header={header} gap="none" footer={<ChatComposer onSend={() => undefined} placeholder={placeholder} disabled />}>
      <View style={{ alignItems: 'center', gap: spacing.xs, paddingTop: spacing.lg, paddingBottom: spacing.sm }} accessibilityLabel="Loading conversation" accessibilityRole="progressbar">
        <Skeleton circle={layout.avatarSize[showName ? 'lg' : 'md']} />
        {showName ? (
          <View style={{ alignSelf: 'stretch', marginTop: spacing.xs }}>
            <SkeletonLine variant="headline" width="35%" align="center" />
          </View>
        ) : null}
        <SkeletonLine variant="subhead" width="55%" align="center" />
        <View style={{ alignSelf: 'stretch', marginTop: spacing.xs }}>
          <SkeletonLine variant="caption" width="70%" align="center" />
        </View>
      </View>
      <View style={{ paddingBottom: spacing.sm }}>
        {SKELETON_BUBBLES.map((b, i) => (
          <View key={i} style={{ alignItems: b.mine ? 'flex-end' : 'flex-start', marginTop: b.first ? spacing.md : spacing.xxs }}>
            <Skeleton width={b.width} height={body + (spacing.sm + 2) * 2} radius={radius.lg} />
          </View>
        ))}
      </View>
    </Screen>
  );
}

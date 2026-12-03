import { ChevronDown } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Divider, GroupCornersContext, groupCorners, Icon, PressableScale, Text, useGroupCorners, useTheme } from '@/design-system';
import { useTimingValue } from '@/motion';

export type AccordionItemProps = { title: string; open: boolean; onToggle: () => void; children: ReactNode };

export function AccordionItem({ title, open, onToggle, children }: AccordionItemProps) {
  const { spacing } = useTheme();
  const corners = useGroupCorners();
  const [height, setHeight] = useState(0);
  const t = useTimingValue(open ? 1 : 0, 'base');
  const clip = useAnimatedStyle(() => ({ height: interpolate(t.value, [0, 1], [0, height]), opacity: interpolate(t.value, [0, 0.4, 1], [0, 0.4, 1]) }));
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${t.value * 180}deg` }] }));
  return (
    <View>
      <PressableScale
        onPress={onToggle}
        radius={corners ?? 0}
        focusInset
        scaleTo={1}
        haptic="selection"
        accessibilityLabel={title}
        accessibilityState={{ expanded: open }}
        contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, minHeight: 56 }}
      >
        <Text variant="bodyStrong" style={{ flex: 1 }}>
          {title}
        </Text>
        <Animated.View style={chevron}>
          <Icon icon={ChevronDown} size="md" color={open ? 'primary' : 'textSubtle'} />
        </Animated.View>
      </PressableScale>
      <Animated.View style={[{ overflow: 'hidden' }, clip]} accessibilityElementsHidden={!open} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

export type AccordionProps = { items: readonly { id: string; title: string; content: ReactNode }[]; defaultOpen?: string | null; radius?: number };

export function Accordion({ items, defaultOpen = null, radius = 0 }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpen);
  return (
    <View>
      {items.map((item, i) => (
        <View key={item.id}>
          {i > 0 ? <Divider inset="lg" /> : null}
          <GroupCornersContext.Provider value={groupCorners(radius, i === 0, i === items.length - 1 && openId !== item.id)}>
            <AccordionItem title={item.title} open={openId === item.id} onToggle={() => setOpenId(openId === item.id ? null : item.id)}>
              {item.content}
            </AccordionItem>
          </GroupCornersContext.Provider>
        </View>
      ))}
    </View>
  );
}

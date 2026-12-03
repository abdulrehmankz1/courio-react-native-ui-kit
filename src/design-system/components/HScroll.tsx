import { Children, useEffect, useRef } from 'react';
import { ScrollView, View, type ScrollViewInstance, type ScrollViewProps } from 'react-native';

import { useIsRTL } from '../direction';
import { layout, spacing, type SpacingToken } from '../tokens';

export type HScrollProps = ScrollViewProps & {
  gap?: SpacingToken;
  // Bleeds the row past the parent's side padding to the screen edge: `true` = the screen gutter, a number = that inset, `false` = none.
  bleed?: boolean | number;
  // Index of the child to keep in view; the row scrolls to centre it whenever it changes.
  activeIndex?: number;
};

// Horizontal scroller that runs edge to edge while its first and last items still line up with the content gutter.
export function HScroll({ gap = 'sm', bleed = true, activeIndex, style, contentContainerStyle, children, onContentSizeChange, onLayout, ...rest }: HScrollProps) {
  const inset = bleed === false ? 0 : bleed === true ? layout.screenGutter : bleed;
  const rtl = useIsRTL();
  const ref = useRef<ScrollViewInstance>(null);
  const placedFor = useRef<boolean | null>(null);
  const slots = useRef<{ x: number; width: number }[]>([]);
  const viewport = useRef(0);

  const center = (index: number | undefined) => {
    const slot = index === undefined ? undefined : slots.current[index];
    // Layout x is physical (left origin) in both directions, so one formula serves LTR and RTL.
    if (slot && viewport.current) ref.current?.scrollTo({ x: Math.max(0, slot.x + slot.width / 2 - viewport.current / 2), animated: true });
  };
  useEffect(() => center(activeIndex), [activeIndex]);

  // A mirrored row keeps its scroll origin on the left, so RTL rows start from the right end; a direction change re-places the row.
  const place = () => {
    if (placedFor.current === rtl) return;
    placedFor.current = rtl;
    if (rtl) ref.current?.scrollToEnd({ animated: false });
    else ref.current?.scrollTo({ x: 0, animated: false });
  };
  useEffect(place, [rtl]);

  return (
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      {...rest}
      onLayout={(e) => {
        viewport.current = e.nativeEvent.layout.width;
        onLayout?.(e);
      }}
      onContentSizeChange={(w, h) => {
        place();
        onContentSizeChange?.(w, h);
      }}
      style={[{ flexGrow: 0, marginHorizontal: -inset }, style]}
      contentContainerStyle={[{ gap: spacing[gap], paddingHorizontal: inset, alignItems: 'center' }, contentContainerStyle]}
    >
      {activeIndex === undefined
        ? children
        : Children.toArray(children).map((child, i) => (
            <View
              key={i}
              onLayout={(e) => {
                slots.current[i] = e.nativeEvent.layout;
                if (i === activeIndex) center(i);
              }}
            >
              {child}
            </View>
          ))}
    </ScrollView>
  );
}

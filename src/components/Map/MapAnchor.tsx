import type { ReactNode } from 'react';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useMapFrame } from './MapContext';

export type MapAnchorProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  origin?: { x: number; y: number };
  pointerEvents?: 'auto' | 'none' | 'box-none';
  children: ReactNode;
};

// Pins an element's `origin` to a map-unit point and keeps it a constant size while zooming.
export function MapAnchor({ x, y, width, height, origin = { x: width / 2, y: height / 2 }, pointerEvents = 'box-none', children }: MapAnchorProps) {
  const { world, zoom } = useMapFrame();
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 / zoom.value }] }));
  return (
    <Animated.View
      pointerEvents={pointerEvents}
      style={[{ position: 'absolute', left: x * world.scale - origin.x, top: y * world.scale - origin.y, width, height, transformOrigin: `${origin.x}px ${origin.y}px` }, style]}
    >
      {children}
    </Animated.View>
  );
}

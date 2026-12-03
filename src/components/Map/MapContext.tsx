import { createContext, useContext } from 'react';
import { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

export type MapWorld = { scale: number; width: number; height: number };
export type MapFrame = { world: MapWorld; zoom: SharedValue<number> };

export const MapFrameContext = createContext<MapFrame | null>(null);

export function useMapFrame() {
  const frame = useContext(MapFrameContext);
  if (!frame) throw new Error('useMapFrame must be used inside an InteractiveMap');
  return frame;
}

// Shared value with the current zoom (1 = fitted); read it in worklets to counter-scale.
export const useMapScale = () => useMapFrame().zoom;

// Animated style that keeps an element at a constant on-screen size while the map zooms.
export function useCounterScale() {
  const zoom = useMapScale();
  return useAnimatedStyle(() => ({ transform: [{ scale: 1 / zoom.value }] }));
}

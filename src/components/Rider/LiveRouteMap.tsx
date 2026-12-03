import { useMemo, useState, type Ref } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { buildRoute, coverScale, InteractiveMap, pointAt, RouteTrack, sliceRoute, type InteractiveMapHandle, type MapInsets, type Point, type RouteStop } from '@/components/Map';
import { CityTiles, MAP_CONTENT, MAP_LABELS, MapLabel, ROUTE_POINTS } from '@/components/Tracking';

export type RouteLeg = { from: number; to: number };

export type LiveRouteMapProps = {
  progress: SharedValue<number>;
  leg?: RouteLeg;
  origin?: RouteStop;
  destination?: RouteStop;
  followDensity?: number;
  anchor?: Point;
  controls?: boolean;
  insets?: MapInsets;
  onFollowChange?: (follow: boolean) => void;
  // Spoken map alternative for screen readers.
  summary?: string;
  style?: StyleProp<ViewStyle>;
  handleRef?: Ref<InteractiveMapHandle>;
};

// Screen pixels per city unit: the follow camera and the closest zoom allowed.
const FOLLOW_DENSITY = 2.2;
const MAX_DENSITY = 3.6;
const FULL_LEG: RouteLeg = { from: 0, to: 1 };
const LOWER_THIRD: Point = { x: 0.5, y: 0.66 };

// Navigation map: the camera follows the rider along the leg until the user pans or zooms, then offers Re-center.
export function LiveRouteMap({ progress, leg, origin, destination, followDensity, anchor, controls = true, insets, onFollowChange, summary, style, handleRef }: LiveRouteMapProps) {
  const { from, to } = leg ?? FULL_LEG;
  const points = useMemo(() => sliceRoute(ROUTE_POINTS, from, to), [from, to]);
  const route = useMemo(() => buildRoute(points), [points]);
  const target = useDerivedValue(() => pointAt(route, progress.value));
  const [size, setSize] = useState({ width: 0, height: 0 });
  const unit = coverScale(size, MAP_CONTENT);
  const onLayout = (e: LayoutChangeEvent) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height });
  return (
    <View style={style} onLayout={onLayout}>
      <InteractiveMap
        content={MAP_CONTENT}
        target={target}
        defaultFollow
        onFollowChange={onFollowChange}
        followZoom={(followDensity ?? FOLLOW_DENSITY) / unit}
        minZoom={1}
        maxZoom={MAX_DENSITY / unit}
        anchor={anchor ?? LOWER_THIRD}
        controls={controls}
        insets={insets}
        recenterLabel="Re-center"
        summary={summary}
        style={StyleSheet.absoluteFill}
        ref={handleRef}
        testID="live-route-map"
      >
        {(frame) => (
          <View style={StyleSheet.absoluteFill}>
            <CityTiles world={frame.world} />
            {MAP_LABELS.map((l) => (
              <MapLabel key={l.id} spec={l} />
            ))}
            <RouteTrack points={points} progress={progress} origin={origin} destination={destination} rider riderLabel="You" />
          </View>
        )}
      </InteractiveMap>
    </View>
  );
}

import { LocateFixed, Minus, Plus } from 'lucide-react-native';
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { MapSummary, useA11y, type MapSummaryInput } from '@/accessibility';
import { Button, IconButton, isAndroid, useTheme } from '@/design-system';
import { haptic, useEntering, useExiting, useReduceMotion } from '@/motion';

import { beginGesture, cameraOffset, endGesture, endPinch, engageFollow, flingBy, flyTo, grab, movePinch, panBy, releaseFollow, startPinch, zoomTo, type MapParams, type MapValues } from './map-gestures';
import { MapFrameContext, type MapFrame } from './MapContext';
import { coverScale, doubleTapZoom, fitBounds, MAX_ZOOM, MIN_ZOOM, toPadding, type Bounds, type EdgePadding, type Point, type Size } from './map-math';

export type InteractiveMapHandle = {
  recenter: () => void;
  zoomTo: (zoom: number, focal?: Point) => void;
  reset: () => void;
  fitTo: (bounds: Bounds, padding?: number | Partial<EdgePadding>, animated?: boolean) => void;
};

export type MapInsets = { top?: number; right?: number; bottom?: number };

export type InteractiveMapProps = {
  content: Size;
  children: ReactNode | ((frame: MapFrame) => ReactNode);
  minZoom?: number;
  maxZoom?: number;
  target?: SharedValue<Point>;
  follow?: boolean;
  defaultFollow?: boolean;
  onFollowChange?: (follow: boolean) => void;
  followZoom?: number;
  anchor?: Point;
  controls?: boolean;
  insets?: MapInsets;
  recenterLabel?: string;
  recenterButton?: boolean;
  // Spoken text alternative used when a screen reader or Tap alternatives is on.
  summary?: MapSummaryInput | string;
  onInteractionStart?: () => void;
  onInteractionEnd?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  ref?: Ref<InteractiveMapHandle>;
};

const ZOOM_STEP = 1.6;
const DEFAULT_ANCHOR = { x: 0.5, y: 0.5 };
const ORIGIN: Point = { x: 0, y: 0 };

export function InteractiveMap({
  content,
  children,
  minZoom = MIN_ZOOM,
  maxZoom = MAX_ZOOM,
  target,
  follow,
  defaultFollow = false,
  onFollowChange,
  followZoom = 1.6,
  anchor = DEFAULT_ANCHOR,
  controls = false,
  insets,
  recenterLabel = 'Recenter',
  recenterButton = true,
  summary,
  onInteractionStart,
  onInteractionEnd,
  style,
  testID,
  ref,
}: InteractiveMapProps) {
  const { colors } = useTheme();
  const { screenReader, tapAlternatives, largerTargets } = useA11y();
  const textMode = screenReader || tapAlternatives;
  const reduce = useReduceMotion();
  const entering = useEntering();
  const exiting = useExiting();
  const hasTarget = !!target;
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const [innerFollow, setInnerFollow] = useState(defaultFollow && hasTarget);
  const [limits, setLimits] = useState({ atMin: true, atMax: false });
  const following = (follow ?? innerFollow) && hasTarget;

  const world = useMemo(() => {
    const scale = coverScale(size, content);
    return { scale, width: content.width * scale, height: content.height * scale };
  }, [size, content]);

  const fallback = useSharedValue<Point>(ORIGIN);
  const startFollowing = following;
  const zoom = useSharedValue(startFollowing ? followZoom : minZoom);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const blend = useSharedValue(startFollowing ? 1 : 0);
  const params = useSharedValue<MapParams>({ vw: 0, vh: 0, w: 0, h: 0, unit: 1, min: minZoom, max: maxZoom, ax: anchor.x, ay: anchor.y, followZoom, hasTarget });
  const reduceSV = useSharedValue(reduce);
  const active = useSharedValue(0);
  const pinching = useSharedValue(false);
  const focal = useSharedValue<Point>(ORIGIN);
  const goal = target ?? fallback;
  const s = useMemo<MapValues>(
    () => ({ zoom, tx, ty, blend, params, target: goal, reduce: reduceSV, active, pinching, focal }),
    [zoom, tx, ty, blend, params, goal, reduceSV, active, pinching, focal],
  );

  useEffect(() => {
    s.params.set({ vw: size.width, vh: size.height, w: world.width, h: world.height, unit: world.scale, min: minZoom, max: maxZoom, ax: anchor.x, ay: anchor.y, followZoom, hasTarget });
    s.reduce.set(reduce);
  }, [s, size, world, minZoom, maxZoom, anchor.x, anchor.y, followZoom, hasTarget, reduce]);

  const changeFollow = useCallback(
    (next: boolean) => {
      if (follow === undefined) setInnerFollow(next);
      onFollowChange?.(next);
    },
    [follow, onFollowChange],
  );
  const handlers = useRef({ changeFollow, onInteractionStart, onInteractionEnd });
  useEffect(() => {
    handlers.current = { changeFollow, onInteractionStart, onInteractionEnd };
  });
  const emitFollow = useCallback((next: boolean) => handlers.current.changeFollow(next), []);
  const emitStart = useCallback(() => handlers.current.onInteractionStart?.(), []);
  const emitEnd = useCallback(() => handlers.current.onInteractionEnd?.(), []);

  const firstFollow = useRef(true);
  useEffect(() => {
    if (firstFollow.current) {
      firstFollow.current = false;
      return;
    }
    if (following) engageFollow(s);
    else releaseFollow(s);
  }, [following, s]);

  useImperativeHandle(
    ref,
    () => ({
      recenter: () => {
        grab(s);
        emitFollow(true);
        engageFollow(s);
      },
      zoomTo: (zoom, focal) => zoomTo(s, zoom, focal?.x, focal?.y),
      reset: () => {
        grab(s);
        zoomTo(s, minZoom);
        emitFollow(false);
      },
      fitTo: (bounds, padding, animated = true) => {
        const cam = fitBounds(bounds, size, content, world.scale, toPadding(padding), minZoom, maxZoom);
        emitFollow(false);
        flyTo(s, cam.zoom, cam.tx, cam.ty, animated);
      },
    }),
    [s, emitFollow, minZoom, maxZoom, size, content, world.scale],
  );

  const pan = usePanGesture({
    maxPointers: 2,
    onActivate: () => {
      beginGesture(s, emitFollow, emitStart);
    },
    onUpdate: (e) => {
      panBy(s, e.changeX, e.changeY);
    },
    onDeactivate: (e) => {
      flingBy(s, e.velocityX, e.velocityY);
      endGesture(s, emitEnd);
    },
  });

  const pinch = usePinchGesture({
    onActivate: (e) => {
      beginGesture(s, emitFollow, emitStart);
      startPinch(s, e.focalX, e.focalY);
    },
    onUpdate: (e) => {
      movePinch(s, e.scaleChange, e.focalX, e.focalY);
    },
    onDeactivate: () => {
      endPinch(s);
      endGesture(s, emitEnd);
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: (e) => {
      zoomTo(s, doubleTapZoom(s.zoom.value, s.params.value.min, s.params.value.max), e.x, e.y);
    },
  });

  const gesture = useSimultaneousGestures(pan, pinch, doubleTap);

  const camera = useDerivedValue(() => cameraOffset(s));
  const cameraStyle = useAnimatedStyle(() => ({ transform: [{ translateX: camera.value.x }, { translateY: camera.value.y }, { scale: s.zoom.value }] }));

  useAnimatedReaction(
    () => [s.zoom.value <= s.params.value.min + 0.01, s.zoom.value >= s.params.value.max - 0.01] as const,
    (now, prev) => {
      if (!prev || now[0] !== prev[0] || now[1] !== prev[1]) scheduleOnRN(setLimits, { atMin: now[0], atMax: now[1] });
    },
  );

  const frame = useMemo<MapFrame>(() => ({ world, zoom: s.zoom }), [world, s.zoom]);
  const onLayout = (e: LayoutChangeEvent) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height });
  const step = (factor: number) => {
    haptic('selection');
    zoomTo(s, s.zoom.get() * factor);
  };
  const recenter = () => {
    haptic('light');
    changeFollow(true);
  };
  const pad = { paddingTop: insets?.top ?? 12, paddingBottom: insets?.bottom ?? 12, paddingRight: insets?.right ?? 12 };

  return (
    <View testID={testID} onLayout={onLayout} style={[{ overflow: 'hidden', backgroundColor: colors.sunken }, style]}>
      {size.width > 0 ? (
        <GestureDetector gesture={gesture}>
          <Animated.View
            collapsable={false}
            style={StyleSheet.absoluteFill}
            accessibilityElementsHidden={textMode}
            importantForAccessibility={textMode ? 'no-hide-descendants' : 'auto'}
          >
            <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: world.width, height: world.height, transformOrigin: 'top left' }, cameraStyle]}>
              <MapFrameContext.Provider value={frame}>{typeof children === 'function' ? children(frame) : children}</MapFrameContext.Provider>
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      ) : null}
      {textMode ? (
        <MapSummary
          testID={testID ? `${testID}-summary` : undefined}
          summary={summary ?? 'Interactive map'}
          onZoomIn={limits.atMax ? undefined : () => step(ZOOM_STEP)}
          onZoomOut={limits.atMin ? undefined : () => step(1 / ZOOM_STEP)}
          onCenter={hasTarget ? recenter : undefined}
          centerLabel={recenterLabel}
        />
      ) : null}
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, pad, { alignItems: 'flex-end' }]}>
        <View pointerEvents="box-none" style={{ flex: 1, justifyContent: 'center', gap: 8 }}>
          {controls ? (
            <>
              <IconButton icon={Plus} label="Zoom in" variant="surface" size={largerTargets ? 'lg' : 'md'} disabled={limits.atMax} onPress={() => step(ZOOM_STEP)} />
              <IconButton icon={Minus} label="Zoom out" variant="surface" size={largerTargets ? 'lg' : 'md'} disabled={limits.atMin} onPress={() => step(1 / ZOOM_STEP)} />
            </>
          ) : null}
        </View>
        {recenterButton && hasTarget && !following ? (
          <Animated.View entering={entering(0, 'zoom')} exiting={exiting}>
            {isAndroid ? (
              <Button label={recenterLabel} variant="secondary" size="sm" fullWidth={false} leftIcon={LocateFixed} onPress={recenter} />
            ) : (
              <IconButton icon={LocateFixed} label={recenterLabel} variant="surface" size="lg" onPress={recenter} />
            )}
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

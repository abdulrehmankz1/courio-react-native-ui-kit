import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { interpolate, useAnimatedProps, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/design-system';
import { Scooter, scooterGeometry, splashRoad, splashRoadLength, splashRoadPoints, splashRoadStyle } from '@/illustrations';

import { sampleRoute, smoothHeadings } from '../route-path';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const VIEW = { w: 390, h: 844 };
const ROUTE = smoothHeadings(splashRoadPoints);
const SCOOTER_W = 34;
const SCOOTER_H = (SCOOTER_W * scooterGeometry.viewBox[1]) / scooterGeometry.viewBox[0];
const LEAD = 0.07;
// Scooter parks on the road just below the lockup (sample 13 of 40); the rest of the road draws on as the logo rises.
const PARK = 13 / 40;
const HALO = 0.42;

export type SplashSceneProps = { ride: SharedValue<number>; settle: SharedValue<number>; background: string };

export function SplashScene({ ride, settle, background }: SplashSceneProps) {
  const { illustration } = useTheme();
  const { width, height } = useWindowDimensions();
  const scale = Math.max(width / VIEW.w, height / VIEW.h);
  const ox = (width - VIEW.w * scale) / 2;
  const oy = (height - VIEW.h * scale) / 2;
  const sw = SCOOTER_W * scale;
  const sh = SCOOTER_H * scale;

  const cover = useAnimatedProps(() => {
    const p = Math.min(1, Math.max(ride.value * PARK + LEAD, settle.value));
    return { strokeDashoffset: splashRoadLength * (2 - p) };
  });
  const road = useAnimatedStyle(() => ({ opacity: interpolate(settle.value, [0, 1], [1, 0.4]) }));
  const halo = useAnimatedStyle(() => ({ opacity: settle.value }));
  const r = Math.min(width, height) * HALO;
  const scooter = useAnimatedStyle(() => {
    const s = sampleRoute(ROUTE, ride.value * PARK);
    return {
      opacity: interpolate(ride.value, [0, 0.04], [0, 1], 'clamp'),
      transform: [{ translateX: ox + s.x * scale - sw / 2 }, { translateY: oy + s.y * scale - sh / 2 }, { rotate: `${s.angle}deg` }],
    };
  });

  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, road]}>
        <Svg width={VIEW.w * scale} height={VIEW.h * scale} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} style={{ position: 'absolute', left: ox, top: oy }}>
          <Path d={splashRoad} stroke={illustration.road} strokeWidth={splashRoadStyle.width} fill="none" strokeLinecap="round" />
          <Path
            d={splashRoad}
            stroke={illustration.paper}
            strokeOpacity={0.9}
            strokeWidth={splashRoadStyle.dashWidth}
            fill="none"
            strokeDasharray={splashRoadStyle.dash.join(' ')}
            strokeLinecap="round"
          />
          <AnimatedPath d={splashRoad} stroke={background} strokeWidth={splashRoadStyle.width + 14} fill="none" strokeDasharray={`${splashRoadLength} ${splashRoadLength}`} animatedProps={cover} />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: width / 2 - r, top: height / 2 - r, width: r * 2, height: r * 2 }, halo]}>
        <Svg width={r * 2} height={r * 2}>
          <Defs>
            <RadialGradient id="splashHalo" cx="50%" cy="50%" r="50%">
              <Stop offset="0.62" stopColor={background} stopOpacity={1} />
              <Stop offset="1" stopColor={background} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={r} cy={r} r={r} fill="url(#splashHalo)" />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: sw, height: sh }, scooter]}>
        <Scooter width={sw} height={sh} palette={illustration} />
      </Animated.View>
    </View>
  );
}

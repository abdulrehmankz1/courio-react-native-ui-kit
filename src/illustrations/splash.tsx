import { Circle, Defs, G, Mask, Path, Rect } from 'react-native-svg';
import { Art, Lin, url, useArt, type IllustrationProps } from './base';
import type { Palette } from './palette';

// Scooter viewBox 60×120, nose up = 0°, pivot at its centre (30, 60).
export const scooterGeometry = { viewBox: [60, 120] as const, pivot: { x: 30, y: 60 } };

export function ScooterShape({ p, id }: { p: Palette; id: (n: string) => string }) {
  return (
    <G>
      <Defs>
        <Lin id={id('sBody')} from={p.primaryLight} to={p.primaryDeep} />
        <Lin id={id('sJacket')} from="#3B332D" to="#1F1A16" />
        <Lin id={id('sHelmet')} from="#FFFFFF" to="#E6DDD5" />
        <Lin id={id('sBox')} from={p.kraftLight} to={p.kraftDeep} />
      </Defs>
      <Path d="M30 6C36 6 41 12 41 26L44 92C44 104 38 116 30 116C22 116 16 104 16 92L19 26C19 12 24 6 30 6Z" fill={p.shadow} opacity={0.12} transform="translate(4 5)" />
      <Rect x={25.5} y={2} width={9} height={20} rx={4.5} fill={p.charcoal} />
      <Rect x={26} y={108} width={8} height={11} rx={4} fill={p.charcoal} />
      <Path d="M30 11C38.5 11 41 17 40.5 25L39.5 44H20.5L19.5 25C19 17 21.5 11 30 11Z" fill={url(id('sBody'))} />
      <Path d="M24.5 15.5C26.5 14 33.5 14 35.5 15.5L34.5 21H25.5Z" fill={p.sun} />
      <Path d="M19 44H41L43 90C43 97 37.5 102 30 102C22.5 102 17 97 17 90Z" fill={url(id('sBody'))} />
      <Rect x={8} y={30} width={44} height={5} rx={2.5} fill={p.charcoal} />
      <Rect x={5} y={29} width={9} height={7} rx={3.5} fill="#463D36" />
      <Rect x={46} y={29} width={9} height={7} rx={3.5} fill="#463D36" />
      <Rect x={13} y={80} width={34} height={32} rx={6} fill={url(id('sBox'))} />
      <Rect x={16} y={83} width={28} height={26} rx={4} fill="#FFFFFF" opacity={0.16} />
      <Rect x={27.5} y={80} width={5} height={32} fill={p.tape} />
      <Path d="M17 61C17 53 22 48 30 48C38 48 43 53 43 61C43 71 38 77 30 77C22 77 17 71 17 61Z" fill={url(id('sJacket'))} />
      <Path d="M18.5 55C15 49 12.5 42 11.5 33" stroke="#2A231E" strokeWidth={6} strokeLinecap="round" fill="none" />
      <Path d="M41.5 55C45 49 47.5 42 48.5 33" stroke="#2A231E" strokeWidth={6} strokeLinecap="round" fill="none" />
      <Path d="M17.6 56.5C19 52 21 50 23.5 49L22 55Z" fill={p.primary} />
      <Path d="M42.4 56.5C41 52 39 50 36.5 49L38 55Z" fill={p.primary} />
      <Circle cx={11.5} cy={32.5} r={3.2} fill="#E9B48F" />
      <Circle cx={48.5} cy={32.5} r={3.2} fill="#E9B48F" />
      <Circle cx={30} cy={58} r={10} fill={url(id('sHelmet'))} />
      <Path d="M21.8 53A9.6 9.6 0 0 1 38.2 53Q30 49.5 21.8 53Z" fill={p.charcoal} />
      <Rect x={28.2} y={53} width={3.6} height={14.5} rx={1.8} fill={p.primary} />
      <Circle cx={25.5} cy={60} r={1.8} fill="#FFFFFF" opacity={0.5} />
    </G>
  );
}

export function Scooter(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[60, 120]} {...props}>
      <ScooterShape p={p} id={id} />
    </Art>
  );
}

// Road centre line across a 390×844 viewBox, bottom (off-screen) to top (off-screen).
export const splashRoad = 'M262 900C262 760 84 720 100 560C114 420 296 452 292 300C288 160 150 150 166 -60';
export const splashRoadLength = 1121;
export const splashRoadWidth = 64;
// 41 evenly spaced samples [x, y, angleDeg] along splashRoad, angle 0 = nose up, clockwise positive.
export const splashRoadPoints: readonly (readonly [number, number, number])[] = [[262,900,-1.1],[259.5,872.1,-9.9],[252.1,845.1,-20.4],[240.1,819.8,-29.2],[224.9,796.3,-36.1],[207.5,774.3,-40.1],[189.1,753.2,-41.8],[170.4,732.3,-41.6],[152.1,711,-39.1],[135.2,688.6,-34.5],[120.6,664.8,-28.2],[109.2,639.2,-19.6],[101.9,612.2,-10.3],[99,584.3,-1.3],[100.4,556.3,7.2],[106.6,529,19],[118.7,503.8,32.3],[136.2,482,44.5],[157.4,463.7,53.5],[180.7,448,57.9],[204.6,433.4,58.5],[228.2,418.3,55.4],[250.3,401.1,48.4],[269.2,380.5,36.5],[282.9,356.1,22.2],[290.3,329.1,8.6],[292,301.2,-0.8],[289.4,273.3,-9.5],[282.6,246.1,-18.9],[271.6,220.3,-27.1],[257.4,196.2,-33.2],[241.3,173.3,-36.3],[224.7,150.7,-35.9],[208.8,127.6,-32.7],[194.6,103.4,-27.7],[183,77.9,-21.3],[174.3,51.3,-15.1],[168.5,23.9,-8.8],[165.4,-4,-3.7],[164.7,-32,0.6],[166,-60,3.8]];
export const splashRoadStyle = { band: 'road' as const, width: splashRoadWidth, dash: [16, 14] as const, dashWidth: 3 };

type RoadProps = IllustrationProps & { progress?: number };

// Road for the splash; progress 0..1 reveals it from the bottom along the path.
export function SplashRoad({ progress = 1, ...props }: RoadProps) {
  const { p, id } = useArt(props);
  const off = splashRoadLength * (1 - Math.max(0, Math.min(1, progress)));
  return (
    <Art vb={[390, 844]} {...props}>
      <Defs>
        <Mask id={id('reveal')} maskUnits="userSpaceOnUse" x={0} y={0} width={390} height={844}>
          <Path d={splashRoad} stroke="#FFFFFF" strokeWidth={splashRoadWidth + 12} fill="none" strokeDasharray={`${splashRoadLength} ${splashRoadLength}`} strokeDashoffset={off} />
        </Mask>
      </Defs>
      <G mask={url(id('reveal'))}>
        <Path d={splashRoad} stroke={p.road} strokeWidth={splashRoadWidth} fill="none" strokeLinecap="round" />
        <Path d={splashRoad} stroke={p.paper} strokeOpacity={0.9} strokeWidth={3} fill="none" strokeDasharray="16 14" strokeLinecap="round" />
      </G>
    </Art>
  );
}

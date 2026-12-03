import { Circle, ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Art, Lin, url, useArt, type IllustrationProps } from './base';
import { Backdrop, PinShape, Sparkle, line, type ShapeProps } from './parts';

// Permission scenes use a 300×260 viewBox; overlays (pin, bell) share it so they stack exactly.
export const locationSceneGeometry = {
  viewBox: [300, 260] as const,
  pinTip: { x: 150, y: 150 },
  pulseCenter: { x: 150, y: 152 },
  pulseRadius: { from: 14, to: 70 },
};

function LocationBaseShape({ p, id }: ShapeProps) {
  return (
    <G>
      <Backdrop p={p} cx={150} cy={134} r={112} />
      <Defs>
        <ClipPath id={id('disc')}>
          <Ellipse cx={150} cy={160} rx={110} ry={62} />
        </ClipPath>
        <Lin id={id('land')} from={p.paper} to={p.cream} x1={0} y1={0} x2={0} y2={1} />
      </Defs>
      <Ellipse cx={150} cy={176} rx={104} ry={52} fill={p.shadow} opacity={0.12} />
      <Ellipse cx={150} cy={168} rx={110} ry={62} fill={p.stoneDeep} />
      <G clipPath={url(id('disc'))}>
        <Rect x={30} y={90} width={240} height={140} fill={url(id('land'))} />
        <Path d="M30 196C90 176 120 214 180 196C220 184 240 160 280 170V240H30Z" fill={p.water} />
        <Rect x={70} y={112} width={56} height={30} rx={8} fill={p.park} />
        <G stroke={p.stone} strokeWidth={9} strokeLinecap="round">
          <Path d="M40 150L270 136M110 96L132 226M196 96L208 226" />
        </G>
        <G stroke={p.marking} strokeWidth={2} strokeDasharray="4 5">
          <Path d="M40 150L270 136" />
        </G>
        <Rect x={214} y={110} width={34} height={20} rx={6} fill={p.stone} />
        <Rect x={150} y={168} width={36} height={18} rx={6} fill={p.stone} />
      </G>
      <Ellipse cx={150} cy={152} rx={22} ry={8} fill={p.primary} opacity={0.18} />
      <Ellipse cx={150} cy={152} rx={44} ry={16} fill="none" stroke={p.primary} strokeOpacity={0.25} strokeWidth={2} />
      <Ellipse cx={150} cy={152} rx={10} ry={4} fill={p.shadow} opacity={0.2} />
      <Sparkle x={60} y={70} fill={p.sun} />
      <Sparkle x={248} y={60} s={0.7} fill={p.primary} />
    </G>
  );
}

function LocationPinShape({ p, id }: ShapeProps) {
  return <PinShape p={p} id={id} x={150} y={150} s={1.3} />;
}

export function LocationSceneBase(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[300, 260]} {...props}>
      <LocationBaseShape p={p} id={id} />
    </Art>
  );
}

export function LocationScenePin(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[300, 260]} {...props}>
      <LocationPinShape p={p} id={id} />
    </Art>
  );
}

export function LocationScene(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[300, 260]} {...props}>
      <LocationBaseShape p={p} id={id} />
      <LocationPinShape p={p} id={id} />
    </Art>
  );
}

// Bell swings about its hanger point; badge sits on the bell.
export const notificationSceneGeometry = { viewBox: [300, 260] as const, bellPivot: { x: 150, y: 44 } };

function NotificationBaseShape({ p }: ShapeProps) {
  const card = (y: number, dot: string, w: number, o = 1) => (
    <G opacity={o}>
      <Rect x={58} y={y + 6} width={192} height={44} rx={14} fill={p.shadow} opacity={0.08} />
      <Rect x={54} y={y} width={192} height={44} rx={14} fill={p.paper} />
      <Circle cx={76} cy={y + 22} r={11} fill={dot} opacity={0.18} />
      <Circle cx={76} cy={y + 22} r={5} fill={dot} />
      {line(96, y + 13, w, p.ink)}
      {line(96, y + 25, w + 34, p.stoneDeep, 4)}
    </G>
  );
  return (
    <G>
      <Backdrop p={p} cx={150} cy={130} r={112} />
      {card(156, p.primary, 70)}
      {card(208, p.success, 54, 0.92)}
      <Sparkle x={62} y={64} fill={p.sun} />
      <Sparkle x={246} y={118} s={0.7} fill={p.primary} />
      <Circle cx={232} cy={52} r={4} fill={p.mint} />
    </G>
  );
}

function BellShape({ p, id }: ShapeProps) {
  return (
    <G>
      <Defs>
        <Lin id={id('bell')} from={p.primaryLight} to={p.primaryDeep} x1={0.1} y1={0} x2={0.9} y2={1} />
      </Defs>
      <Circle cx={150} cy={44} r={7} fill={p.primaryDeep} />
      <Circle cx={150} cy={138} r={12} fill={p.primaryDeep} />
      <Path d="M150 50C126 50 112 68 112 92V112C112 118 106 122 100 126V132H200V126C194 122 188 118 188 112V92C188 68 174 50 150 50Z" fill={url(id('bell'))} />
      <Path d="M124 70C128 62 136 57 144 56" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={5} strokeLinecap="round" fill="none" />
      <Rect x={96} y={126} width={108} height={10} rx={5} fill={p.primaryDeep} />
      <Circle cx={186} cy={62} r={14} fill={p.danger} />
      <Circle cx={186} cy={62} r={14} fill="none" stroke={p.paper} strokeWidth={3} />
      <Path d="M182 58.5L187.5 55V69" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  );
}

export function NotificationSceneBase(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[300, 260]} {...props}>
      <NotificationBaseShape p={p} id={id} />
    </Art>
  );
}

export function NotificationSceneBell(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[300, 260]} {...props}>
      <BellShape p={p} id={id} />
    </Art>
  );
}

export function NotificationScene(props: IllustrationProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[300, 260]} {...props}>
      <NotificationBaseShape p={p} id={id} />
      <BellShape p={p} id={id} />
    </Art>
  );
}

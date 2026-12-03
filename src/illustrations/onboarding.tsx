import type { ReactNode } from 'react';
import { Circle, Defs, G, Path, Rect } from 'react-native-svg';
import { Art, Lin, Shadow, url, useArt, type IllustrationProps } from './base';
import { Backdrop, CheckBadge, IsoBox, Phone, PinShape, Sparkle, line, type ShapeProps } from './parts';

type Layer = (s: ShapeProps) => ReactNode;

// Onboarding scenes share a 320×280 viewBox; each layer is a full-size transparent Svg for parallax stacking.
export const onboardingViewBox = [320, 280] as const;

function layered(back: Layer, mid: Layer, front: Layer) {
  const make = (layers: Layer[]) =>
    function Layered(props: IllustrationProps) {
      const { p, id } = useArt(props);
      return (
        <Art vb={[320, 280]} {...props}>
          {layers.map((L, i) => (
            <G key={i}>{L({ p, id })}</G>
          ))}
        </Art>
      );
    };
  return { Back: make([back]), Mid: make([mid]), Front: make([front]), All: make([back, mid, front]) };
}

const send = layered(
  ({ p }) => (
    <G>
      <Backdrop p={p} cx={168} cy={140} r={112} />
      <Path d="M40 210C70 120 150 70 270 72" stroke={p.primary} strokeOpacity={0.35} strokeWidth={2.5} strokeDasharray="2 8" strokeLinecap="round" fill="none" />
    </G>
  ),
  ({ p, id }) => (
    <G>
      <Phone p={p} id={id} x={112} y={28} w={116} h={222} />
      <Rect x={117} y={33} width={106} height={58} rx={14} fill={p.primary} />
      {line(129, 52, 46, p.onPrimary)}
      {line(129, 62, 30, p.onPrimary, 4)}
      <Rect x={125} y={102} width={90} height={74} rx={12} fill={p.cream} />
      <Circle cx={138} cy={119} r={5} fill={p.success} />
      <Path d="M138 126V150" stroke={p.stoneDeep} strokeWidth={2} strokeDasharray="2 4" strokeLinecap="round" />
      <Circle cx={138} cy={157} r={5} fill={p.primary} />
      {line(150, 116, 52, p.ink)}
      {line(150, 154, 40, p.ink)}
      {line(150, 125, 30, p.stoneDeep, 4)}
      {line(150, 163, 44, p.stoneDeep, 4)}
      <Rect x={125} y={186} width={42} height={30} rx={9} fill={p.cream} />
      <Rect x={173} y={186} width={42} height={30} rx={9} fill={p.primarySoft} />
      <Rect x={173} y={186} width={42} height={30} rx={9} fill="none" stroke={p.primary} strokeWidth={2} />
      <Rect x={125} y={224} width={90} height={18} rx={9} fill={p.primary} />
    </G>
  ),
  ({ p, id }) => (
    <G>
      <IsoBox p={p} id={id} x={36} y={160} w={92} h={58} />
      <G transform="translate(236 46) rotate(-12)">
        <Shadow cx={30} cy={66} rx={20} ry={4} color={p.shadow} />
        <Defs>
          <Lin id={id('plane')} from={p.paper} to={p.primarySoft} />
        </Defs>
        <Path d="M0 30L62 4L44 58L30 40Z" fill={url(id('plane'))} />
        <Path d="M30 40L62 4L22 34Z" fill={p.primaryMuted} />
        <Path d="M30 40L34 54L40 46Z" fill={p.primary} />
      </G>
      <Sparkle x={58} y={70} s={1.1} fill={p.sun} />
      <Sparkle x={282} y={196} s={0.8} fill={p.primary} />
    </G>
  ),
);

const track = layered(
  ({ p }) => (
    <G>
      <Backdrop p={p} cx={160} cy={142} r={114} />
      <Rect x={60} y={48} width={200} height={180} rx={28} fill={p.paper} opacity={0.9} />
      <G stroke={p.stone} strokeWidth={12} strokeLinecap="round">
        <Path d="M60 110H260M60 176H260M120 48V228M200 48V228" />
      </G>
      <Rect x={136} y={60} width={50} height={36} rx={8} fill={p.successSoft} />
      <Rect x={214} y={190} width={34} height={28} rx={8} fill={p.infoSoft} />
    </G>
  ),
  ({ p, id }) => (
    <G>
      <Path d="M92 196H112C116 196 120 192 120 188V122C120 116 124 110 130 110H192C196 110 200 106 200 102V82" stroke={p.primary} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Circle cx={92} cy={196} r={10} fill={p.paper} />
      <Circle cx={92} cy={196} r={6} fill={p.success} />
      <PinShape p={p} id={id} x={200} y={84} s={0.85} />
      <G transform="translate(140 110)">
        <Circle r={20} fill={p.primary} opacity={0.18} />
        <Circle r={13} fill={p.paper} />
        <Circle r={10} fill={p.primary} />
        <Path d="M-4 -4L5 0L-4 4Z" fill={p.onPrimary} />
      </G>
    </G>
  ),
  ({ p }) => (
    <G>
      <G transform="translate(28 30)">
        <Rect x={4} y={6} width={104} height={46} rx={14} fill={p.shadow} opacity={0.12} />
        <Rect width={104} height={46} rx={14} fill={p.paper} />
        <Circle cx={22} cy={23} r={12} fill={p.primarySoft} />
        <Circle cx={22} cy={23} r={6.5} fill="none" stroke={p.primary} strokeWidth={2} />
        <Path d="M22 19.5V23L24.5 24.5" stroke={p.primary} strokeWidth={1.8} strokeLinecap="round" fill="none" />
        {line(42, 15, 40, p.ink)}
        {line(42, 26, 52, p.stoneDeep, 4)}
      </G>
      <G transform="translate(196 214)">
        <Rect x={4} y={6} width={100} height={40} rx={20} fill={p.shadow} opacity={0.12} />
        <Rect width={100} height={40} rx={20} fill={p.charcoal} />
        <Circle cx={20} cy={20} r={10} fill={p.success} />
        <Path d="M15.5 20L18.8 23L24.5 17" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {line(38, 13, 46, '#FFFFFF')}
        {line(38, 23, 30, '#FFFFFF', 4)}
      </G>
    </G>
  ),
);

const deliver = layered(
  ({ p, id }) => (
    <G>
      <Backdrop p={p} cx={160} cy={140} r={114} />
      <Defs>
        <Lin id={id('wall')} from={p.paper} to={p.stone} x1={0} y1={0} x2={0} y2={1} />
      </Defs>
      <Path d="M74 108L160 46L246 108V236H74Z" fill={url(id('wall'))} />
      <Path d="M62 114L160 40L258 114" stroke={p.primaryDeep} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Rect x={92} y={130} width={36} height={34} rx={6} fill={p.infoSoft} />
      <Rect x={109} y={130} width={2} height={34} fill={p.paper} />
    </G>
  ),
  ({ p, id }) => (
    <G>
      <Defs>
        <Lin id={id('door')} from={p.primaryLight} to={p.primaryDeep} x1={0} y1={0} x2={0.6} y2={1} />
      </Defs>
      <Rect x={150} y={124} width={72} height={112} rx={8} fill={p.charcoal} />
      <Rect x={156} y={130} width={60} height={106} rx={5} fill={url(id('door'))} />
      <Rect x={164} y={140} width={44} height={36} rx={4} fill="#FFFFFF" opacity={0.16} />
      <Circle cx={206} cy={190} r={3.5} fill={p.sun} />
      <Rect x={48} y={234} width={224} height={8} rx={4} fill={p.stoneDeep} />
      <Rect x={140} y={236} width={92} height={10} rx={5} fill={p.charcoalSoft} />
    </G>
  ),
  ({ p, id }) => (
    <G>
      <IsoBox p={p} id={id} x={82} y={176} w={70} h={42} />
      <CheckBadge p={p} x={250} y={78} r={26} />
      <Sparkle x={52} y={86} s={1.2} fill={p.sun} />
      <Sparkle x={282} y={150} s={0.8} fill={p.primary} />
      <Circle cx={214} cy={40} r={4} fill={p.primary} />
      <Circle cx={68} cy={142} r={3} fill={p.mint} />
      <Rect x={276} y={112} width={10} height={4} rx={2} fill={p.sky} transform="rotate(30 281 114)" />
    </G>
  ),
);

export const OnboardSendBack = send.Back;
export const OnboardSendMid = send.Mid;
export const OnboardSendFront = send.Front;
export const OnboardSend = send.All;
export const OnboardTrackBack = track.Back;
export const OnboardTrackMid = track.Mid;
export const OnboardTrackFront = track.Front;
export const OnboardTrack = track.All;
export const OnboardDeliverBack = deliver.Back;
export const OnboardDeliverMid = deliver.Mid;
export const OnboardDeliverFront = deliver.Front;
export const OnboardDeliver = deliver.All;

export const onboardLayers = {
  send: { back: OnboardSendBack, mid: OnboardSendMid, front: OnboardSendFront },
  track: { back: OnboardTrackBack, mid: OnboardTrackMid, front: OnboardTrackFront },
  deliver: { back: OnboardDeliverBack, mid: OnboardDeliverMid, front: OnboardDeliverFront },
};

import type { ReactNode } from 'react';
import { Circle, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Art, Lin, url, useArt, type IllustrationProps } from './base';
import { Backdrop, CheckBadge, IsoBox, Phone, PinShape, Sparkle, line, type ShapeProps } from './parts';

type Draw = (s: ShapeProps) => ReactNode;

// State scenes share a 240×200 viewBox.
export const stateViewBox = [240, 200] as const;

function scene(draw: Draw, label: string, backdrop = true) {
  return function StateScene(props: IllustrationProps) {
    const { p, id } = useArt(props);
    return (
      <Art vb={[240, 200]} accessibilityLabel={props.accessibilityLabel ?? label} {...props}>
        {backdrop ? <Backdrop p={p} cx={120} cy={100} r={82} /> : null}
        {draw({ p, id })}
      </Art>
    );
  };
}

const floor = (p: ShapeProps['p'], rx = 56, cx = 120, cy = 170) => <Ellipse cx={cx} cy={cy} rx={rx} ry={7} fill={p.shadow} opacity={0.12} />;

function OpenBox({ p, id, x, y }: ShapeProps & { x: number; y: number }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      <Defs>
        <Lin id={id('obL')} from={p.kraft} to="#DF9A55" x1={0} y1={0} x2={0} y2={1} />
        <Lin id={id('obR')} from="#D38B48" to={p.kraftDeep} x1={0} y1={0} x2={0} y2={1} />
      </Defs>
      <Path d="M0 25L50 0L100 25L50 50Z" fill="#8E5A2C" />
      <Path d="M8 25L50 4L92 25L50 46Z" fill="#6E4422" />
      <Path d="M0 25L-18 6L32 -19L50 0Z" fill={p.kraftLight} />
      <Path d="M100 25L118 6L68 -19L50 0Z" fill="#F2BC7E" />
      <Path d="M0 25L50 50V100L0 75Z" fill={url(id('obL'))} />
      <Path d="M100 25L50 50V100L100 75Z" fill={url(id('obR'))} />
      <Path d="M0 25L50 50L34 66L-16 41Z" fill={p.kraftLight} />
      <Path d="M100 25L50 50L66 66L116 41Z" fill="#E7A564" />
    </G>
  );
}

const emptyOrders: Draw = (s) => (
  <G>
    {floor(s.p, 62)}
    <OpenBox {...s} x={70} y={70} />
    <Sparkle x={50} y={52} fill={s.p.sun} />
    <Sparkle x={196} y={64} s={0.7} fill={s.p.primary} />
    <Path d="M120 60V36M104 62L94 44M136 62L146 44" stroke={s.p.primaryMuted} strokeWidth={4} strokeLinecap="round" />
  </G>
);

const emptyNotifications: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('mb')} from={p.paper} to={p.stoneDeep} x1={0.1} y1={0} x2={0.9} y2={1} />
    </Defs>
    {floor(p, 48)}
    <Circle cx={120} cy={44} r={6} fill={p.stoneDeep} />
    <Circle cx={120} cy={146} r={11} fill={p.stoneDeep} />
    <Path d="M120 48C98 48 86 64 86 86V106C86 112 80 116 74 120V126H166V120C160 116 154 112 154 106V86C154 64 142 48 120 48Z" fill={url(id('mb'))} />
    <Rect x={70} y={122} width={100} height={10} rx={5} fill={p.stoneDeep} />
    <Path d="M100 92C104 96 108 96 112 92M128 92C132 96 136 96 140 92" stroke={p.ink} strokeWidth={3} strokeLinecap="round" fill="none" />
    <Path d="M164 46H178L164 62H178M184 28H193L184 38H193" stroke={p.primary} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </G>
);

const emptySearch: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('lens')} from="#FFFFFF" to="#DCEBFD" fromOpacity={0.95} toOpacity={0.8} />
      <Lin id={id('hd')} from={p.primaryLight} to={p.primaryDeep} />
    </Defs>
    {floor(p, 60)}
    <Rect x={52} y={64} width={120} height={92} rx={14} fill={p.paper} />
    <G stroke={p.stone} strokeWidth={8} strokeLinecap="round">
      <Path d="M52 104H172M98 64V156" />
    </G>
    <Rect x={110} y={116} width={40} height={26} rx={6} fill="#D3EEDB" />
    <Path d="M156 140L192 176" stroke={url(id('hd'))} strokeWidth={14} strokeLinecap="round" />
    <Circle cx={136} cy={116} r={36} fill={p.charcoal} />
    <Circle cx={136} cy={116} r={28} fill={url(id('lens'))} />
    <Path d="M118 102C122 96 128 92 134 91" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" />
    <Path d="M129 109C129 104 132 101 137 101C142 101 145 104 145 108C145 113 137 113 137 119M137 126V127" stroke={p.primary} strokeWidth={4} strokeLinecap="round" fill="none" />
  </G>
);

const offline: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('cl')} from={p.paper} to={p.stone} x1={0} y1={0} x2={0} y2={1} />
    </Defs>
    {floor(p, 58)}
    <Path d="M70 150C54 150 44 138 44 124C44 110 56 100 70 100C72 78 90 62 112 62C132 62 148 74 154 92C170 90 190 102 190 122C190 138 178 150 162 150Z" fill={url(id('cl'))} />
    <G stroke={p.stoneDeep} strokeWidth={7} strokeLinecap="round" fill="none">
      <Path d="M90 112C108 96 132 96 150 112" />
      <Path d="M102 124C112 116 128 116 138 124" />
    </G>
    <Circle cx={120} cy={136} r={5} fill={p.stoneDeep} />
    <Path d="M86 82L158 150" stroke={p.paper} strokeWidth={12} strokeLinecap="round" />
    <Path d="M86 82L158 150" stroke={p.danger} strokeWidth={6} strokeLinecap="round" />
  </G>
);

const notFound: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('sign')} from={p.primaryLight} to={p.primaryDeep} />
    </Defs>
    {floor(p, 54)}
    <Path d="M40 168C70 150 90 166 108 150" stroke={p.primary} strokeOpacity={0.5} strokeWidth={3} strokeDasharray="2 8" strokeLinecap="round" fill="none" />
    <Rect x={116} y={56} width={8} height={114} rx={4} fill={p.slate} />
    <Path d="M70 62H150L162 74L150 86H70Z" fill={url(id('sign'))} />
    <Path d="M170 96H96L84 108L96 120H170Z" fill={p.slate} />
    <Path d="M82 74H130" stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={5} strokeLinecap="round" />
    <Path d="M104 108H154" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={5} strokeLinecap="round" />
    <PinShape p={p} id={id} x={182} y={162} s={0.8} fill={p.stoneDeep} />
    <Path d="M176.5 128C176.5 124.5 179 122.5 182 122.5C185 122.5 187.5 124.5 187.5 127.3C187.5 130.5 182.5 130.5 182.5 134" stroke={p.paper} strokeWidth={2.6} strokeLinecap="round" fill="none" />
  </G>
);

function WarnBadge({ p, x, y, s = 1 }: { p: ShapeProps['p']; x: number; y: number; s?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M24 4C26 4 27.5 5 28.5 6.8L46 38C47.8 41.3 45.5 45 41.7 45H6.3C2.5 45 0.2 41.3 2 38L19.5 6.8C20.5 5 22 4 24 4Z" fill={p.shadow} opacity={0.12} transform="translate(3 4)" />
      <Path d="M24 4C26 4 27.5 5 28.5 6.8L46 38C47.8 41.3 45.5 45 41.7 45H6.3C2.5 45 0.2 41.3 2 38L19.5 6.8C20.5 5 22 4 24 4Z" fill={p.warning} />
      <Rect x={21.5} y={16} width={5} height={15} rx={2.5} fill="#FFFFFF" />
      <Circle cx={24} cy={37} r={2.8} fill="#FFFFFF" />
    </G>
  );
}

const errorGeneric: Draw = (s) => (
  <G>
    <IsoBox {...s} x={66} y={58} w={96} h={56} />
    <Path d="M86 110L96 100L104 112L112 98" stroke={s.p.kraftDeep} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.8} />
    <WarnBadge p={s.p} x={146} y={98} s={1.1} />
  </G>
);

const maintenance: Draw = ({ p, id }) => {
  const teeth = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <G>
      <Defs>
        <Lin id={id('gear')} from={p.primaryLight} to={p.primaryDeep} />
        <Lin id={id('gear2')} from={p.paper} to={p.stoneDeep} />
        <Lin id={id('wr')} from={p.charcoalSoft} to={p.charcoal} />
      </Defs>
      {floor(p, 60)}
      <G transform="translate(104 98)">
        {teeth.map((a) => (
          <Rect key={a} x={-9} y={-50} width={18} height={20} rx={4} fill={url(id('gear'))} transform={`rotate(${a})`} />
        ))}
        <Circle r={38} fill={url(id('gear'))} />
        <Circle r={15} fill={p.peach} />
      </G>
      <G transform="translate(166 132)">
        {teeth.map((a) => (
          <Rect key={a} x={-5} y={-27} width={10} height={11} rx={2.5} fill={url(id('gear2'))} transform={`rotate(${a + 20})`} />
        ))}
        <Circle r={20} fill={url(id('gear2'))} />
        <Circle r={7} fill={p.peach} />
      </G>
      <G transform="rotate(-40 120 110)">
        <Rect x={114} y={70} width={12} height={84} rx={6} fill={url(id('wr'))} />
        <Path d="M106 58C106 48 112 42 120 40V54H128V40C136 42 142 48 142 58C142 66 136 72 126 74H114C110 72 106 66 106 58Z" transform="translate(-4 0)" fill={url(id('wr'))} />
      </G>
    </G>
  );
};

const updateRequired: Draw = (s) => {
  const { p } = s;
  return (
    <G>
      {floor(p, 46)}
      <Phone {...s} x={84} y={34} w={72} h={134} />
      {line(98, 62, 44, p.stone, 8)}
      {line(98, 76, 30, p.stone, 6)}
      <Rect x={98} y={92} width={44} height={44} rx={10} fill={p.primarySoft} />
      <Rect x={98} y={146} width={44} height={10} rx={5} fill={p.primary} />
      <G transform="translate(164 70)">
        <Circle cx={2} cy={3} r={24} fill={p.shadow} opacity={0.12} />
        <Circle r={24} fill={p.primary} />
        <Path d="M0 12V-10M-9 -2L0 -11L9 -2" stroke={p.onPrimary} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </G>
      <Sparkle x={58} y={60} fill={p.sun} />
    </G>
  );
};

const success: Draw = (s) => (
  <G>
    <IsoBox {...s} x={64} y={52} w={100} h={60} />
    <CheckBadge p={s.p} x={160} y={128} r={26} />
    <Sparkle x={54} y={56} fill={s.p.sun} />
    <Sparkle x={190} y={58} s={0.8} fill={s.p.primary} />
  </G>
);

const confetti = (p: ShapeProps['p']) => {
  const bits: [number, number, string, number][] = [
    [58, 52, p.primary, 20], [86, 34, p.sun, -30], [150, 30, p.mint, 40], [184, 52, p.sky, -10], [196, 92, p.berry, 60],
    [44, 96, p.plum, -50], [170, 120, p.sun, 15], [70, 130, p.mint, 70], [128, 22, p.primaryLight, -20],
  ];
  return bits.map(([x, y, c, r], i) =>
    i % 3 === 0 ? <Circle key={i} cx={x} cy={y} r={4} fill={c} /> : <Rect key={i} x={x - 6} y={y - 2.5} width={12} height={5} rx={2.5} fill={c} transform={`rotate(${r} ${x} ${y})`} />,
  );
};

const celebration: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('cone')} from={p.primaryLight} to={p.primaryDeep} />
    </Defs>
    {floor(p, 46, 104, 172)}
    {confetti(p)}
    <Path d="M64 166L104 76L154 126Z" fill={url(id('cone'))} />
    <Path d="M80 130L94 98L104 108L86 148Z" fill={p.sun} opacity={0.9} />
    <Path d="M70 152L76 138L90 152Z" fill="#FFFFFF" opacity={0.6} />
    <Ellipse cx={129} cy={101} rx={34} ry={10} fill={p.primaryDeep} transform="rotate(45 129 101)" />
    <Path d="M134 92C146 70 166 66 184 74M126 84C122 64 130 48 146 40" stroke={p.primary} strokeWidth={3.5} strokeLinecap="round" fill="none" />
    <Path d="M144 104C162 100 176 108 186 122" stroke={p.mint} strokeWidth={3.5} strokeLinecap="round" fill="none" />
  </G>
);

function Gift({ p, id, x, y, s = 1 }: ShapeProps & { x: number; y: number; s?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Defs>
        <Lin id={id('gb')} from={p.primaryLight} to={p.primaryDeep} x1={0} y1={0} x2={0.4} y2={1} />
        <Lin id={id('gl')} from={p.primaryLight} to={p.primary} x1={0} y1={0} x2={0.4} y2={1} />
      </Defs>
      <Rect x={8} y={44} width={84} height={62} rx={8} fill={url(id('gb'))} />
      <Rect x={0} y={28} width={100} height={22} rx={7} fill={url(id('gl'))} />
      <Rect x={43} y={28} width={14} height={78} fill={p.sun} />
      <Rect x={8} y={50} width={84} height={6} fill="#000000" opacity={0.1} />
      <Path d="M50 28C40 8 20 8 22 20C24 28 38 28 50 28Z" fill={p.sun} />
      <Path d="M50 28C60 8 80 8 78 20C76 28 62 28 50 28Z" fill="#F2B21C" />
      <Circle cx={50} cy={27} r={6} fill="#F2B21C" />
    </G>
  );
}

const referral: Draw = (s) => (
  <G>
    {floor(s.p, 52)}
    <Gift {...s} x={70} y={58} />
    <G transform="translate(168 54)">
      <Circle r={18} fill={s.p.paper} />
      <Circle r={13} fill={s.p.mint} />
      <Path d="M-6 0H6M0 -6V6" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" />
    </G>
    <Sparkle x={52} y={60} fill={s.p.sun} />
    <Circle cx={196} cy={110} r={4} fill={s.p.primary} />
  </G>
);

const rewards: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('gold')} from="#FFD966" to="#E59A0C" x1={0.1} y1={0} x2={0.9} y2={1} />
      <Lin id={id('base')} from={p.charcoalSoft} to={p.charcoal} x1={0} y1={0} x2={0} y2={1} />
    </Defs>
    {floor(p, 48)}
    <Path d="M80 58C60 58 56 72 60 84C64 96 76 100 88 98" stroke="#E59A0C" strokeWidth={8} strokeLinecap="round" fill="none" />
    <Path d="M160 58C180 58 184 72 180 84C176 96 164 100 152 98" stroke="#E59A0C" strokeWidth={8} strokeLinecap="round" fill="none" />
    <Path d="M78 46H162V70C162 94 144 112 120 112C96 112 78 94 78 70Z" fill={url(id('gold'))} />
    <Path d="M90 54V70C90 82 96 92 104 98" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={5} strokeLinecap="round" fill="none" />
    <Rect x={112} y={110} width={16} height={22} fill="#E59A0C" />
    <Rect x={92} y={130} width={56} height={16} rx={5} fill={url(id('base'))} />
    <Rect x={84} y={144} width={72} height={20} rx={6} fill={url(id('base'))} />
    <Rect x={106} y={150} width={28} height={6} rx={3} fill={p.primary} />
    <Path d="M120 62L124.5 71L134 72.3L127 79L128.8 88.5L120 84L111.2 88.5L113 79L106 72.3L115.5 71Z" fill="#FFFFFF" />
    <Sparkle x={58} y={40} fill={p.sun} />
    <Sparkle x={186} y={124} s={0.8} fill={p.primary} />
  </G>
);

const wallet: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('wl')} from={p.primaryLight} to={p.primaryDeep} x1={0} y1={0} x2={0.4} y2={1} />
      <Lin id={id('cd')} from="#3E3631" to={p.charcoal} />
      <Lin id={id('coin')} from="#FFD966" to="#E59A0C" />
    </Defs>
    {floor(p, 62)}
    <G transform="rotate(-8 120 80)">
      <Rect x={74} y={44} width={104} height={64} rx={10} fill={url(id('cd'))} />
      <Rect x={86} y={58} width={18} height={13} rx={3} fill={p.sun} />
      {line(86, 88, 46, '#FFFFFF')}
    </G>
    <Rect x={52} y={76} width={136} height={86} rx={16} fill={url(id('wl'))} />
    <Rect x={52} y={76} width={136} height={14} rx={7} fill="#FFFFFF" opacity={0.18} />
    <Path d="M150 104H196V136H150C142 136 136 130 136 122V118C136 110 142 104 150 104Z" fill={p.primaryDeep} />
    <Circle cx={154} cy={120} r={6} fill={p.sun} />
    <G>
      <Ellipse cx={74} cy={166} rx={18} ry={6} fill="#C98208" />
      <Rect x={56} y={150} width={36} height={16} fill="#E59A0C" />
      <Ellipse cx={74} cy={150} rx={18} ry={6} fill={url(id('coin'))} />
    </G>
  </G>
);

function Shield({ p, id, x, y, s = 1, children }: ShapeProps & { x: number; y: number; s?: number; children?: ReactNode }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Defs>
        <Lin id={id('sh')} from={p.primaryLight} to={p.primaryDeep} x1={0.1} y1={0} x2={0.9} y2={1} />
      </Defs>
      <Path d="M50 0L96 16V50C96 80 76 102 50 112C24 102 4 80 4 50V16Z" fill={url(id('sh'))} />
      <Path d="M50 0L96 16V50C96 80 76 102 50 112Z" fill="#000000" opacity={0.08} />
      <Path d="M50 12L84 24V50C84 72 70 90 50 98C30 90 16 72 16 50V24Z" fill="#FFFFFF" opacity={0.14} />
      {children}
    </G>
  );
}

const security: Draw = (s) => (
  <G>
    {floor(s.p, 48)}
    <Shield {...s} x={70} y={44}>
      <Rect x={33} y={46} width={34} height={28} rx={6} fill={s.p.onPrimary} />
      <Path d="M39 47V40C39 33 44 28 50 28C56 28 61 33 61 40V47" stroke={s.p.onPrimary} strokeWidth={5} fill="none" />
      <Circle cx={50} cy={58} r={4} fill={s.p.primary} />
      <Rect x={48.5} y={58} width={3} height={9} rx={1.5} fill={s.p.primary} />
    </Shield>
    <Sparkle x={54} y={64} fill={s.p.sun} />
    <Sparkle x={190} y={90} s={0.8} fill={s.p.primary} />
  </G>
);

// Biometric frame; BiometricScanLine overlays it and sweeps y between scan.top and scan.bottom.
export const biometricGeometry = { viewBox: [240, 200] as const, scan: { top: 48, bottom: 148, centerY: 98 } };

const biometricBase: Draw = ({ p }) => (
  <G>
    <G stroke={p.primary} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <Path d="M70 64V54C70 46 76 40 84 40H94" />
      <Path d="M146 40H156C164 40 170 46 170 54V64" />
      <Path d="M170 132V142C170 150 164 156 156 156H146" />
      <Path d="M94 156H84C76 156 70 150 70 142V132" />
    </G>
    <G stroke={p.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <Path d="M104 80V88M136 80V88" />
      <Path d="M122 82V104H116" />
      <Path d="M104 118C114 128 126 128 136 118" />
    </G>
  </G>
);

const biometricLine: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('scan')} from={p.primary} to={p.primary} x1={0} y1={0} x2={0} y2={1} fromOpacity={0} toOpacity={0.35} />
    </Defs>
    <Rect x={66} y={78} width={108} height={20} fill={url(id('scan'))} />
    <Rect x={62} y={96} width={116} height={4} rx={2} fill={p.primary} />
  </G>
);

// Envelope layers in the 240×200 viewBox, stacked back → flap → letter → front. Flap hinge at y = 96; scaleY -1 about it closes the flap.
export const mailOpenGeometry = { viewBox: [240, 200] as const, flapHinge: { x: 120, y: 96 }, letterRest: { y: 0 }, letterOut: { y: -26 } };

const mailBack: Draw = ({ p }) => (
  <G>
    {floor(p, 70, 120, 172)}
    <Rect x={56} y={92} width={128} height={74} rx={10} fill={p.primaryDeep} />
  </G>
);
const mailFlap: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('flap')} from={p.primaryLight} to={p.primary} x1={0} y1={1} x2={0} y2={0} />
    </Defs>
    <Path d="M56 96L112 52C117 48 123 48 128 52L184 96Z" fill={url(id('flap'))} />
  </G>
);
const mailLetter: Draw = ({ p }) => (
  <G>
    <Rect x={72} y={62} width={96} height={86} rx={8} fill={p.paper} />
    {line(84, 76, 50, p.primary, 6)}
    {line(84, 90, 72, p.stone, 5)}
    {line(84, 101, 60, p.stone, 5)}
    {line(84, 112, 66, p.stone, 5)}
  </G>
);
const mailFront: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('pocket')} from={p.primaryLight} to={p.primaryDeep} x1={0} y1={0} x2={0.3} y2={1} />
    </Defs>
    <Path d="M56 100L114 136C118 138.5 122 138.5 126 136L184 100V156C184 161.5 179.5 166 174 166H66C60.5 166 56 161.5 56 156Z" fill={url(id('pocket'))} />
    <Path d="M56 156L106 126M184 156L134 126" stroke="#000000" strokeOpacity={0.08} strokeWidth={3} />
  </G>
);

const documents: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('idc')} from={p.paper} to={p.surfaceAlt} x1={0} y1={0} x2={0.4} y2={1} />
    </Defs>
    {floor(p, 64)}
    <G transform="rotate(6 136 92)">
      <Rect x={96} y={34} width={84} height={112} rx={10} fill={p.paper} />
      {line(108, 50, 40, p.primary, 6)}
      {line(108, 64, 60, p.stone, 5)}
      {line(108, 75, 52, p.stone, 5)}
      {line(108, 86, 60, p.stone, 5)}
      {line(108, 97, 34, p.stone, 5)}
    </G>
    <Rect x={44} y={86} width={112} height={72} rx={12} fill={url(id('idc'))} />
    <Rect x={44} y={86} width={112} height={18} rx={9} fill={p.primary} />
    <Rect x={44} y={96} width={112} height={8} fill={p.primary} />
    <Circle cx={74} cy={128} r={15} fill={p.primarySoft} />
    <Circle cx={74} cy={124} r={6} fill={p.primaryMuted} />
    <Path d="M64 138C66 132 70 130 74 130C78 130 82 132 84 138" fill={p.primaryMuted} />
    {line(98, 118, 44, p.ink, 5)}
    {line(98, 130, 34, p.stoneDeep, 4)}
    {line(98, 140, 40, p.stoneDeep, 4)}
    <CheckBadge p={p} x={170} y={146} r={18} />
  </G>
);

const support: Draw = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('hs')} from={p.slate} to={p.ink} />
      <Lin id={id('cup')} from={p.primaryLight} to={p.primaryDeep} />
    </Defs>
    {floor(p, 54, 108, 172)}
    <Path d="M66 104C66 70 84 50 108 50C132 50 150 70 150 104" stroke={url(id('hs'))} strokeWidth={10} fill="none" strokeLinecap="round" />
    <Rect x={52} y={96} width={30} height={46} rx={14} fill={url(id('cup'))} />
    <Rect x={134} y={96} width={30} height={46} rx={14} fill={url(id('cup'))} />
    <Path d="M150 138C150 154 138 162 122 162H112" stroke={url(id('hs'))} strokeWidth={6} fill="none" strokeLinecap="round" />
    <Rect x={100} y={154} width={18} height={14} rx={7} fill={p.ink} />
    <G transform="translate(146 30)">
      <Path d="M4 4H66C69 4 72 7 72 10V40C72 43 69 46 66 46H30L16 58V46H10C7 46 4 43 4 40V10C4 7 7 4 10 4Z" fill={p.shadow} opacity={0.12} transform="translate(3 4)" />
      <Path d="M4 4H66C69 4 72 7 72 10V40C72 43 69 46 66 46H30L16 58V46H10C7 46 4 43 4 40V10C4 7 7 4 10 4Z" fill={p.paper} />
      <Circle cx={24} cy={25} r={4.5} fill={p.primary} />
      <Circle cx={38} cy={25} r={4.5} fill={p.primary} opacity={0.6} />
      <Circle cx={52} cy={25} r={4.5} fill={p.primary} opacity={0.3} />
    </G>
  </G>
);

export const EmptyOrders = scene(emptyOrders, 'No orders yet');
export const EmptyNotifications = scene(emptyNotifications, 'No notifications');
export const EmptySearch = scene(emptySearch, 'No results');
export const Offline = scene(offline, 'Offline');
export const NotFound404 = scene(notFound, 'Page not found');
export const ErrorGeneric = scene(errorGeneric, 'Something went wrong');
export const Maintenance = scene(maintenance, 'Maintenance');
export const UpdateRequired = scene(updateRequired, 'Update required');
export const Success = scene(success, 'Success');
export const Celebration = scene(celebration, 'Celebration');
export const Referral = scene(referral, 'Invite friends');
export const Rewards = scene(rewards, 'Rewards');
export const WalletScene = scene(wallet, 'Wallet');
export const SecurityShield = scene(security, 'Security');
export const DocumentsKYC = scene(documents, 'Identity documents');
export const Support = scene(support, 'Support');

export const BiometricFrame = scene(biometricBase, 'Face scan');
export const BiometricScanLine = scene(biometricLine, 'Scan line', false);
export const Biometric = scene((s) => (
  <G>
    {biometricBase(s)}
    {biometricLine(s)}
  </G>
), 'Face scan');

export const MailOpenBack = scene(mailBack, 'Envelope');
export const MailOpenFlap = scene(mailFlap, 'Envelope flap', false);
export const MailOpenLetter = scene(mailLetter, 'Letter', false);
export const MailOpenFront = scene(mailFront, 'Envelope front', false);
export const MailOpen = scene((s) => (
  <G>
    {mailBack(s)}
    {mailFlap(s)}
    {mailLetter(s)}
    {mailFront(s)}
  </G>
), 'Open envelope');

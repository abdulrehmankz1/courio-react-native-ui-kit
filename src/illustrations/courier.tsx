import { Circle, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Art, Lin, url, useArt, type IllustrationProps } from './base';
import { skinTones } from './palette';

type HeroProps = IllustrationProps & { skin?: string };

// Login hero, viewBox 360×240; the figure is cropped at the bottom edge so a card can overlap it.
export function CourierHero({ skin = skinTones[2], ...props }: HeroProps) {
  const { p, id } = useArt(props);
  return (
    <Art vb={[360, 240]} {...props}>
      <Defs>
        <Lin id={id('halo')} from={p.peachDeep} to={p.peach} x1={0} y1={0} x2={0} y2={1} />
        <Lin id={id('skin')} from={skin} to={skin} />
        <Lin id={id('jacket')} from={p.primaryLight} to={p.primaryDeep} x1={0.1} y1={0} x2={0.9} y2={1} />
        <Lin id={id('sleeve')} from={p.primary} to={p.primaryDeep} x1={0} y1={0} x2={1} y2={1} />
        <Lin id={id('cap')} from={p.primaryLight} to={p.primaryDeep} x1={0} y1={0} x2={0.8} y2={1} />
        <Lin id={id('boxF')} from={p.kraft} to={p.kraftDeep} x1={0} y1={0} x2={0.4} y2={1} />
        <Lin id={id('boxT')} from="#FCDDB0" to={p.kraftLight} x1={0} y1={0} x2={1} y2={1} />
      </Defs>
      <Circle cx={252} cy={150} r={104} fill={url(id('halo'))} opacity={0.7} />
      <Path d="M58 196C86 196 92 150 128 142C160 135 166 104 150 82" stroke={p.primary} strokeWidth={3} strokeDasharray="2 9" strokeLinecap="round" fill="none" opacity={0.7} />
      <G transform="translate(132 40)">
        <Ellipse cx={18} cy={42} rx={9} ry={3} fill={p.shadow} opacity={0.12} />
        <Path d="M18 38C15.5 35 6 28 6 19.5A12 12 0 0 1 30 19.5C30 28 20.5 35 18 38Z" fill={p.primary} />
        <Circle cx={18} cy={19.5} r={5} fill="#FFFFFF" />
      </G>
      <G transform="translate(34 178)">
        <Path d="M0 8L14 1L28 8L14 15Z" fill="#FCDDB0" />
        <Path d="M0 8L14 15V31L0 24Z" fill={p.kraft} />
        <Path d="M28 8L14 15V31L28 24Z" fill={p.kraftDeep} />
        <Path d="M6 5L20 12V16" stroke={p.tape} strokeWidth={3} fill="none" />
      </G>

      <Path d="M186 240C186 170 196 128 228 118L250 112L272 118C304 128 314 170 314 240Z" fill={url(id('jacket'))} />
      <Path d="M206 132C194 146 186 170 186 200L200 204C202 178 208 158 218 146Z" fill={url(id('sleeve'))} />
      <Path d="M294 132C306 146 314 170 314 200L300 204C298 178 292 158 282 146Z" fill={url(id('sleeve'))} />
      <Rect x={240} y={94} width={20} height={22} rx={8} fill={skin} />
      <Path d="M240 104C246 108 254 108 260 104V112H240Z" fill="#000000" opacity={0.12} />
      <Path d="M236 114L250 132L264 114L258 111L250 120L242 111Z" fill="#FFFFFF" />
      <Path d="M228 118C240 116 244 118 250 132L236 140Z" fill={p.primaryDeep} opacity={0.55} />
      <Path d="M272 118C260 116 256 118 250 132L264 140Z" fill={p.primaryDeep} opacity={0.55} />

      <Ellipse cx={223.5} cy={76} rx={5.5} ry={7.5} fill={skin} />
      <Ellipse cx={276.5} cy={76} rx={5.5} ry={7.5} fill={skin} />
      <Path d="M224 70C224 52 235 44 250 44C265 44 276 52 276 70V80C276 96 264 106 250 106C236 106 224 96 224 80Z" fill={url(id('skin'))} />
      <Path d="M262 50C272 56 276 66 276 76V80C276 92 270 101 260 104C268 94 270 82 268 70C267 62 265 56 262 50Z" fill="#000000" opacity={0.1} />
      <Path d="M224 72C223 62 226 56 230 52H236C232 58 230 64 230 72Z" fill="#2B211C" />
      <Path d="M276 72C277 62 274 56 270 52H264C268 58 270 64 270 72Z" fill="#2B211C" />
      <Path d="M222 62C222 44 234 35 250 35C266 35 278 44 278 62C270 59 260 58 250 58C240 58 230 59 222 62Z" fill={url(id('cap'))} />
      <Path d="M226 66C236 70 264 70 274 66V71C264 74 236 74 226 71Z" fill="#000000" opacity={0.12} />
      <Path d="M222 62C232 58 268 58 278 62L279 66C268 62 232 62 221 66Z" fill={p.primaryDeep} />
      <Path d="M236 64C252 57 284 57 300 66C294 72 256 72 236 68Z" fill={p.primaryDeep} />
      <Path d="M246 63C262 59 282 60 294 65" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={1.5} fill="none" />
      <Path d="M233 42C238 38 244 37 250 37" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Circle cx={250} cy={48} r={5} fill="#FFFFFF" />
      <Path d="M250 52.5C249 51.3 246.6 49.6 246.6 47.6A3.4 3.4 0 0 1 253.4 47.6C253.4 49.6 251 51.3 250 52.5Z" fill={p.primary} />
      <Rect x={234} y={70} width={10} height={3} rx={1.5} fill="#2B211C" />
      <Rect x={256} y={70} width={10} height={3} rx={1.5} fill="#2B211C" />
      <Ellipse cx={239} cy={80} rx={3} ry={3.6} fill="#1F1915" />
      <Ellipse cx={261} cy={80} rx={3} ry={3.6} fill="#1F1915" />
      <Circle cx={240} cy={78.8} r={1} fill="#FFFFFF" />
      <Circle cx={262} cy={78.8} r={1} fill="#FFFFFF" />
      <Path d="M247 88.5C248.5 90 251.5 90 253 88.5" stroke="#000000" strokeOpacity={0.2} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      <Ellipse cx={233} cy={90} rx={5} ry={3} fill={p.berry} opacity={0.2} />
      <Ellipse cx={267} cy={90} rx={5} ry={3} fill={p.berry} opacity={0.2} />
      <Path d="M241 93C246 99 254 99 259 93C254 95.5 246 95.5 241 93Z" fill="#7A2E22" />

      <G transform="translate(262 112) rotate(-6)">
        <Path d="M0 10L12 0H62L52 10Z" fill={url(id('boxT'))} />
        <Path d="M52 10L62 0V30L52 40Z" fill={p.kraftDeep} />
        <Rect x={0} y={10} width={52} height={30} rx={3} fill={url(id('boxF'))} />
        <Rect x={22} y={10} width={8} height={30} fill={p.tape} opacity={0.9} />
        <Path d="M22 10L34 0H42L30 10Z" fill={p.tape} opacity={0.9} />
      </G>
      <Path d="M196 160L214 144H318L304 160Z" fill={url(id('boxT'))} />
      <Path d="M304 160L318 144V218L304 236Z" fill={p.kraftDeep} />
      <Rect x={196} y={160} width={108} height={80} rx={6} fill={url(id('boxF'))} />
      <Rect x={242} y={160} width={16} height={80} fill={p.tape} opacity={0.92} />
      <Path d="M242 160L260 144H276L258 160Z" fill={p.tape} opacity={0.92} />
      <Rect x={206} y={176} width={28} height={20} rx={3} fill="#FFFFFF" opacity={0.95} />
      <Rect x={210} y={181} width={14} height={2.5} rx={1.2} fill={p.primary} />
      <Rect x={210} y={187} width={20} height={2} rx={1} fill={p.stoneDeep} />
      <Rect x={210} y={191} width={10} height={2} rx={1} fill={p.stoneDeep} />
      <G fill={p.kraftDeep} opacity={0.7}>
        <Rect x={270} y={210} width={2} height={14} />
        <Rect x={274} y={210} width={4} height={14} />
        <Rect x={280} y={210} width={2} height={14} />
        <Rect x={284} y={210} width={3} height={14} />
        <Rect x={289} y={210} width={2} height={14} />
      </G>
      <Path d="M186 196C186 188 194 184 200 186L204 214C198 218 188 214 186 206Z" fill={skin} />
      <Path d="M314 196C314 188 306 184 300 186L296 214C302 218 312 214 314 206Z" fill={skin} />
      <Path d="M196 200H206M196 206H206" stroke="#000000" strokeOpacity={0.12} strokeWidth={1.5} strokeLinecap="round" />
      <Path d="M294 200H304M294 206H304" stroke="#000000" strokeOpacity={0.12} strokeWidth={1.5} strokeLinecap="round" />
    </Art>
  );
}

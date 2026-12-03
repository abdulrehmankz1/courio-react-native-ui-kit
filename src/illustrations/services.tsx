import type { ReactNode } from 'react';
import { Circle, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Art, Lin, url, useArt, type IllustrationProps } from './base';
import { IsoBox, type ShapeProps } from './parts';

type IconShape = (s: ShapeProps) => ReactNode;

function icon(draw: IconShape, label: string) {
  return function ServiceIcon(props: IllustrationProps) {
    const { p, id } = useArt(props);
    return (
      <Art vb={[64, 64]} size={64} accessibilityLabel={props.accessibilityLabel ?? label} {...props}>
        {draw({ p, id })}
      </Art>
    );
  };
}

function Ground({ p, w = 26 }: ShapeProps & { w?: number }) {
  return <Ellipse cx={33} cy={54.5} rx={w} ry={2.6} fill={p.shadow} opacity={0.14} />;
}

function Tyre({ p, cx, cy = 47, r = 7 }: ShapeProps & { cx: number; cy?: number; r?: number }) {
  return (
    <G>
      <Circle cx={cx} cy={cy} r={r} fill={p.charcoal} />
      <Circle cx={cx} cy={cy} r={r * 0.45} fill={p.stone} />
      <Circle cx={cx} cy={cy} r={r * 0.16} fill={p.charcoalSoft} />
    </G>
  );
}

const bike = (withBox: boolean): IconShape =>
  function Bike(s) {
    const { p, id } = s;
    return (
      <G>
        <Defs>
          <Lin id={id('bk')} from={p.primaryLight} to={p.primaryDeep} />
        </Defs>
        <Ground {...s} />
        {withBox ? (
          <G>
            <Rect x={5} y={13} width={19} height={16} rx={3} fill={p.kraft} />
            <Rect x={5} y={13} width={19} height={5} rx={2.5} fill={p.kraftLight} />
            <Rect x={12.5} y={13} width={4} height={16} fill={p.tape} />
          </G>
        ) : null}
        <Path d="M44 22L50 46" stroke={p.charcoal} strokeWidth={3} strokeLinecap="round" />
        <Path d="M7 42C7 33 13 29 21 29H33L37 40H12Z" fill={url(id('bk'))} />
        <Rect x={18} y={37} width={24} height={5} rx={2.5} fill={p.primaryDeep} />
        <Path d="M37 41L42.5 21H48L44 41Z" fill={url(id('bk'))} />
        <Rect x={14} y={25} width={17} height={5} rx={2.5} fill={p.charcoal} />
        <Rect x={39} y={18} width={11} height={3.4} rx={1.7} fill={p.charcoal} />
        <Rect x={47} y={24} width={4} height={4} rx={1.5} fill={p.sun} />
        <Path d="M11 31C14 30 18 30 21 30" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={2} strokeLinecap="round" />
        <Tyre {...s} cx={15} />
        <Tyre {...s} cx={49} />
      </G>
    );
  };

const car: IconShape = (s) => {
  const { p, id } = s;
  return (
    <G>
      <Defs>
        <Lin id={id('car')} from="#8CC2FA" to="#3D86E0" x1={0} y1={0} x2={0.5} y2={1} />
      </Defs>
      <Ground {...s} w={28} />
      <Path d="M5 44V37C5 33 8 31 12 30L19 21C21 19 23 18 26 18H40C43 18 45 19 47 21L54 30C58 31 60 34 60 38V44C60 46 58.5 47.5 56.5 47.5H8.5C6.5 47.5 5 46 5 44Z" fill={url(id('car'))} />
      <Path d="M21.5 23H31V30H16Z" fill="#E6F2FF" />
      <Path d="M34 23H43.5L48.5 30H34Z" fill="#E6F2FF" />
      <Path d="M24 23H27L22 30H19Z" fill="#FFFFFF" opacity={0.7} />
      <Rect x={32} y={31} width={1.6} height={13} fill="#2F6FC0" opacity={0.6} />
      <Rect x={36} y={34} width={5} height={1.8} rx={0.9} fill="#FFFFFF" opacity={0.8} />
      <Rect x={55} y={34} width={5} height={3.5} rx={1.5} fill={p.sun} />
      <Rect x={5} y={35} width={3.5} height={4} rx={1.5} fill={p.danger} />
      <Rect x={5} y={40} width={55} height={3} fill={p.primary} />
      <Tyre {...s} cx={17} cy={47.5} />
      <Tyre {...s} cx={48} cy={47.5} />
    </G>
  );
};

const van: IconShape = (s) => {
  const { p, id } = s;
  return (
    <G>
      <Defs>
        <Lin id={id('van')} from={p.paper} to={p.surfaceAlt} x1={0} y1={0} x2={0.5} y2={1} />
      </Defs>
      <Ground {...s} w={28} />
      <Path d="M5 44V17C5 14.5 7 12.5 9.5 12.5H41C43.5 12.5 45.5 13.6 46.8 15.6L54.5 27.5C58 28.5 60 31.5 60 35V44C60 46 58.5 47.5 56.5 47.5H8.5C6.5 47.5 5 46 5 44Z" fill={url(id('van'))} />
      <Path d="M41 17H43.5C44.5 17 45.3 17.5 45.8 18.3L51 27.5H41Z" fill="#CFE6FB" />
      <Rect x={5} y={31} width={55} height={5} fill={p.primary} />
      <Rect x={10} y={18} width={24} height={9} rx={3} fill={p.primarySoft} />
      <Path d="M14 22.5H22" stroke={p.primary} strokeWidth={2.4} strokeLinecap="round" />
      <Rect x={38} y={17} width={1.5} height={27} fill={p.stoneDeep} />
      <Rect x={55.5} y={38} width={4.5} height={3.5} rx={1.5} fill={p.sun} />
      <Tyre {...s} cx={17} cy={47.5} />
      <Tyre {...s} cx={48} cy={47.5} />
    </G>
  );
};

const truck: IconShape = (s) => {
  const { p, id } = s;
  return (
    <G>
      <Defs>
        <Lin id={id('trk')} from={p.primaryLight} to={p.primaryDeep} x1={0} y1={0} x2={0.5} y2={1} />
        <Lin id={id('cab')} from={p.paper} to={p.stoneDeep} x1={0} y1={0} x2={0.3} y2={1} />
      </Defs>
      <Ground {...s} w={29} />
      <Rect x={3} y={11} width={38} height={31} rx={4} fill={url(id('trk'))} />
      <Rect x={3} y={11} width={38} height={4} rx={2} fill={p.onPrimary} opacity={0.25} />
      <Rect x={9} y={20} width={16} height={3} rx={1.5} fill={p.onPrimary} opacity={0.9} />
      <Rect x={9} y={26} width={10} height={2.4} rx={1.2} fill={p.onPrimary} opacity={0.55} />
      <Path d="M43 22H53C54.5 22 55.8 22.8 56.5 24L60.5 31.5C61 32.5 61.3 33.5 61.3 34.6V44H43Z" fill={url(id('cab'))} />
      <Path d="M46 25H52.5L55.6 31H46Z" fill="#CFE6FB" />
      <Rect x={2} y={41} width={60} height={4} rx={2} fill={p.charcoal} />
      <Rect x={58} y={36} width={3.5} height={3.5} rx={1.4} fill={p.sun} />
      <Tyre {...s} cx={14} cy={47} r={6.5} />
      <Tyre {...s} cx={51} cy={47} r={6.5} />
    </G>
  );
};

const courier: IconShape = (s) => {
  const { p } = s;
  return (
    <G>
      <IsoBox {...s} x={9} y={10} w={40} h={26} />
      <G transform="translate(38 32)">
        <Circle cx={10} cy={10} r={12} fill={p.shadow} opacity={0.12} />
        <Circle cx={9} cy={9} r={12} fill={p.primary} />
        <Path d="M10.5 2L4.5 10.5H9L7.5 16L13.5 7.5H9Z" fill={p.onPrimary} />
      </G>
    </G>
  );
};

const sendIcon: IconShape = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('pl')} from="#A48AF0" to={p.plum} />
    </Defs>
    <Path d="M6 50C14 44 18 46 24 40" stroke={p.primary} strokeWidth={2.5} strokeDasharray="1 5" strokeLinecap="round" fill="none" />
    <Ellipse cx={38} cy={55} rx={16} ry={2.5} fill={p.shadow} opacity={0.12} />
    <Path d="M14 30L58 10L46 50L34 40Z" fill="#D9CCFA" />
    <Path d="M14 30L58 10L32 34Z" fill={url(id('pl'))} />
    <Path d="M32 34L58 10L34 40L36 50Z" fill="#5B3FB8" />
    <Path d="M34 40L46 50L58 10Z" fill="#C3B1F7" />
  </G>
);

const moving: IconShape = (s) => {
  const { p, id } = s;
  return (
    <G>
      <Defs>
        <Lin id={id('sofa')} from="#5AD6B6" to="#1E9C7E" x1={0} y1={0} x2={0.3} y2={1} />
      </Defs>
      <Ground {...s} w={27} />
      <Rect x={6} y={30} width={44} height={18} rx={6} fill={url(id('sofa'))} />
      <Rect x={2} y={34} width={10} height={16} rx={4} fill="#1E9C7E" />
      <Rect x={44} y={34} width={10} height={16} rx={4} fill="#1E9C7E" />
      <Rect x={10} y={40} width={36} height={8} rx={3} fill="#3CC6A3" />
      <Rect x={6} y={50} width={3} height={4} rx={1} fill={p.charcoal} />
      <Rect x={47} y={50} width={3} height={4} rx={1} fill={p.charcoal} />
      <IsoBox {...s} k="m" x={30} y={6} w={30} h={18} shadow={false} />
    </G>
  );
};

const international: IconShape = ({ p, id }) => (
  <G>
    <Defs>
      <Lin id={id('glb')} from="#8CC8FF" to="#3478D6" />
    </Defs>
    <Ellipse cx={30} cy={56} rx={16} ry={2.6} fill={p.shadow} opacity={0.14} />
    <Circle cx={30} cy={31} r={21} fill={url(id('glb'))} />
    <Path d="M17 19C22 17 25 21 24 25C23 29 18 28 17 32C16 35 13 34 11 31C11 26 13 22 17 19Z" fill="#5BD3A8" />
    <Path d="M33 15C38 14 44 17 46 22C42 24 40 22 37 24C34 26 36 30 33 31C30 31 29 27 30 23C31 20 29 17 33 15Z" fill="#5BD3A8" />
    <Path d="M30 37C35 36 40 39 41 44C37 49 32 51 28 51C27 47 25 44 27 41C28 39 28 38 30 37Z" fill="#5BD3A8" />
    <Path d="M15 22C18 16 23 12 29 11" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2.5} strokeLinecap="round" fill="none" />
    <Path d="M4 40C10 52 38 54 58 32" stroke={p.primary} strokeWidth={2} strokeDasharray="1 4.5" strokeLinecap="round" fill="none" />
    <G transform="translate(52 20) rotate(-40)">
      <Path d="M0 -9C1.6 -9 2 -7 2 -5V-1L9 3V5.5L2 3.5V7L4.5 9V10.5L0 9.3L-4.5 10.5V9L-2 7V3.5L-9 5.5V3L-2 -1V-5C-2 -7 -1.6 -9 0 -9Z" fill={p.primary} />
    </G>
  </G>
);

const locker: IconShape = (s) => {
  const { p, id } = s;
  const doors = [
    [10, 10], [27, 10], [10, 25], [27, 25], [10, 40], [27, 40],
  ];
  return (
    <G>
      <Defs>
        <Lin id={id('lk')} from="#5A5048" to={p.charcoal} />
        <Lin id={id('lkd')} from={p.primaryLight} to={p.primaryDeep} />
      </Defs>
      <Ground {...s} w={24} />
      <Rect x={6} y={6} width={42} height={48} rx={6} fill={url(id('lk'))} />
      {doors.map(([x, y], i) => (
        <G key={i}>
          <Rect x={x} y={y} width={14} height={12} rx={2.5} fill={i === 3 ? '#1C1814' : '#6A5F56'} />
          {i === 3 ? null : <Rect x={x + 9.5} y={y + 5} width={2.5} height={2.5} rx={1} fill={p.stone} />}
        </G>
      ))}
      <Rect x={29.5} y={30} width={9} height={7} rx={1.5} fill={p.kraft} />
      <Path d="M41 25L54 22V40L41 37Z" fill={url(id('lkd'))} />
      <Circle cx={50.5} cy={31} r={1.4} fill="#FFFFFF" />
    </G>
  );
};

export const ServiceRide = icon(bike(false), 'Ride');
export const ServiceCourier = icon(courier, 'Courier');
export const ServiceCar = icon(car, 'Car');
export const ServiceTruck = icon(truck, 'Truck');
export const ServiceSend = icon(sendIcon, 'Send');
export const ServiceMoving = icon(moving, 'Moving');
export const ServiceInternational = icon(international, 'International');
export const ServiceLocker = icon(locker, 'Locker');
export const VehicleBike = icon(bike(true), 'Bike');
export const VehicleCar = icon(car, 'Car');
export const VehicleVan = icon(van, 'Van');
export const VehicleTruck = icon(truck, 'Truck');

export const serviceIcons = {
  ride: ServiceRide,
  courier: ServiceCourier,
  car: ServiceCar,
  truck: ServiceTruck,
  send: ServiceSend,
  moving: ServiceMoving,
  international: ServiceInternational,
  locker: ServiceLocker,
};

export const vehicleIcons = { bike: VehicleBike, car: VehicleCar, van: VehicleVan, truck: VehicleTruck };

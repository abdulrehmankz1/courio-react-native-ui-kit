import { useId } from 'react';
import Animated, { useAnimatedProps } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { useTheme } from '@/design-system';
import { useSpringValue } from '@/motion';

import {
  ChartAxisLabels,
  ChartFrame,
  ChartGrid,
  ChartHitAreas,
  ChartTooltip,
  TOOLTIP_ROOM,
  defaultFormat,
  useChartWidth,
  useGrow,
  useSelection,
  type ChartBaseProps,
} from './ChartShared';
import { buildAreaPath, buildLinePath, niceMax, pathLength, plotLine, peakIndex } from './chart-utils';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const DOT_RADIUS = 5;

export type LineChartProps = ChartBaseProps & { area?: boolean; showGrid?: boolean };

export function LineChart({ data, accessibilityLabel, height = 180, selectedIndex, onSelect, formatValue = defaultFormat, area = true, showGrid = true }: LineChartProps) {
  const { colors } = useTheme();
  const gradientId = `area${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { width, onLayout } = useChartWidth();
  const values = data.map((d) => d.value);
  const max = niceMax(Math.max(0, ...values));
  const { index, select } = useSelection(peakIndex(values), selectedIndex, onSelect);
  const progress = useGrow(values.join(','), 1000);
  const slot = width / Math.max(1, data.length);
  const inset = slot / 2;
  const points = plotLine(values, width, height - DOT_RADIUS * 2, max, inset).map((p) => ({ x: p.x, y: p.y + DOT_RADIUS }));
  const length = pathLength(points);
  const active = points[index];
  const dotX = useSpringValue(active?.x ?? 0, 'snappy');
  const dotY = useSpringValue(active?.y ?? 0, 'snappy');
  const lineProps = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - progress.value) }));
  const areaProps = useAnimatedProps(() => ({ opacity: progress.value }));
  const dotProps = useAnimatedProps(() => ({ cx: dotX.value, cy: dotY.value, opacity: progress.value }));
  const current = data[index];

  return (
    <>
      <ChartFrame
        height={height}
        ready={width > 0 && !!current && !!active}
        onLayout={onLayout}
        overlay={current && active ? <ChartTooltip x={active.x} y={TOOLTIP_ROOM + active.y - 50} width={width} label={current.label} value={formatValue(current.value)} /> : null}
      >
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.primaryFill} stopOpacity={0.28} />
              <Stop offset="1" stopColor={colors.primaryFill} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          {showGrid ? <ChartGrid width={width} height={height} /> : null}
          {area ? <AnimatedPath d={buildAreaPath(points, height)} fill={`url(#${gradientId})`} animatedProps={areaProps} /> : null}
          <AnimatedPath
            d={buildLinePath(points)}
            stroke={colors.primaryFill}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={length}
            animatedProps={lineProps}
          />
          <AnimatedCircle r={DOT_RADIUS} fill={colors.surface} stroke={colors.primaryFill} strokeWidth={3} animatedProps={dotProps} />
        </Svg>
        <ChartHitAreas data={data} selected={index} label={accessibilityLabel} format={formatValue} onSelect={select} />
      </ChartFrame>
      <ChartAxisLabels data={data} selected={index} />
    </>
  );
}

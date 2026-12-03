import { View } from 'react-native';
import Animated, { useAnimatedProps } from 'react-native-reanimated';
import Svg, { Rect } from 'react-native-svg';

import { Skeleton, SkeletonLine, useTheme, withAlpha } from '@/design-system';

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
import { clamp01, niceMax, peakIndex } from './chart-utils';

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const STAGGER = 0.45;

export type BarChartProps = ChartBaseProps & { showGrid?: boolean };

type BarProps = { x: number; width: number; plotHeight: number; target: number; order: number; count: number; progress: ReturnType<typeof useGrow>; fill: string };

function Bar({ x, width, plotHeight, target, order, count, progress, fill }: BarProps) {
  const offset = count > 1 ? (order / (count - 1)) * STAGGER : 0;
  const props = useAnimatedProps(() => {
    const h = Math.max(width, target * clamp01((progress.value - offset) / (1 - STAGGER)));
    return { y: plotHeight - h, height: h };
  });
  return <AnimatedRect x={x} width={width} rx={Math.min(width / 2, 8)} fill={fill} animatedProps={props} y={plotHeight - width} height={width} />;
}

export function BarChart({ data, accessibilityLabel, height = 180, selectedIndex, onSelect, formatValue = defaultFormat, showGrid = true }: BarChartProps) {
  const { colors } = useTheme();
  const { width, onLayout } = useChartWidth();
  const values = data.map((d) => d.value);
  const max = niceMax(Math.max(0, ...values));
  const { index, select } = useSelection(peakIndex(values), selectedIndex, onSelect);
  const progress = useGrow(values.join(','));
  const slot = width / Math.max(1, data.length);
  const barWidth = Math.min(32, slot * 0.52);
  const barTop = (i: number) => height - Math.max(barWidth, clamp01(values[i] / max) * height);
  const current = data[index];

  return (
    <>
      <ChartFrame
        height={height}
        ready={width > 0 && !!current}
        onLayout={onLayout}
        overlay={current ? <ChartTooltip x={slot * index + slot / 2} y={TOOLTIP_ROOM + barTop(index) - 42} width={width} label={current.label} value={formatValue(current.value)} /> : null}
      >
        <Svg width={width} height={height}>
          {showGrid ? <ChartGrid width={width} height={height} /> : null}
          {data.map((d, i) => (
            <Bar
              key={d.label}
              x={slot * i + (slot - barWidth) / 2}
              width={barWidth}
              plotHeight={height}
              target={Math.max(barWidth, clamp01(d.value / max) * height)}
              order={i}
              count={data.length}
              progress={progress}
              fill={i === index ? colors.primaryFill : withAlpha(colors.primaryFill, 0.26)}
            />
          ))}
        </Svg>
        <ChartHitAreas data={data} selected={index} label={accessibilityLabel} format={formatValue} onSelect={select} />
      </ChartFrame>
      <ChartAxisLabels data={data} selected={index} />
    </>
  );
}

const BAR_SHAPE = [0.45, 0.7, 0.55, 0.9, 0.6, 0.8, 0.5];

// Same box as BarChart: tooltip room, plot height and the caption axis row.
export function BarChartSkeleton({ height = 180, bars = 7 }: { height?: number; bars?: number }) {
  const { spacing } = useTheme();
  return (
    <View>
      <View style={{ paddingTop: TOOLTIP_ROOM, height: TOOLTIP_ROOM + height, flexDirection: 'row', alignItems: 'flex-end' }}>
        {Array.from({ length: bars }, (_, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center' }}>
            <Skeleton width="52%" height={height * BAR_SHAPE[i % BAR_SHAPE.length]} radius="sm" />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', marginTop: spacing.sm }}>
        {Array.from({ length: bars }, (_, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center' }}>
            <SkeletonLine variant="caption" width="50%" align="center" />
          </View>
        ))}
      </View>
    </View>
  );
}

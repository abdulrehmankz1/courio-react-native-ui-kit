import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { useA11y } from '@/accessibility';
import { InteractiveMap, MapAnchor, useMapFrame, type MapInsets } from '@/components/Map';
import { Chip, HScroll, PressableScale, Text, useTheme, withAlpha, type ThemeColors } from '@/design-system';
import { CityMap, CourierMarker, HeatZone } from '@/illustrations';
import { useLoop } from '@/motion';
import { formatNumber, type Zone, type ZoneDemand } from '@/services';

import { MapLabels } from './MapLabels';
import { MAP_HEIGHT, MAP_WIDTH } from './route';

const BLOB_UNITS: Record<ZoneDemand, number> = { surge: 150, high: 128, medium: 104, low: 84 };
const BLOB_PERIOD: Record<ZoneDemand, number> = { surge: 1500, high: 2000, medium: 2600, low: 3200 };
const INTENSITY: Record<ZoneDemand, number> = { surge: 1, high: 0.95, medium: 0.85, low: 0.7 };
const YOU = 54;
const CHIP_BOX = { width: 200, height: 36 };
const CONTENT = { width: MAP_WIDTH, height: MAP_HEIGHT };

export const demandLabel: Record<ZoneDemand, string> = { low: 'Quiet', medium: 'Steady', high: 'Busy', surge: 'Surge' };

export function demandColor(demand: ZoneDemand, colors: ThemeColors) {
  return { low: colors.info, medium: colors.warning, high: colors.primary, surge: colors.danger }[demand];
}

type BlobProps = { zone: Zone; selected: boolean; named?: boolean; onSelect?: (id: string) => void };

function ZoneBlob({ zone, selected, named, onSelect }: BlobProps) {
  const { colors, radius, spacing } = useTheme();
  const { world } = useMapFrame();
  const size = BLOB_UNITS[zone.demand] * world.scale;
  const t = useLoop({ duration: BLOB_PERIOD[zone.demand], reverse: true });
  const pulse = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 1], [0.72, 1]), transform: [{ scale: interpolate(t.value, [0, 1], [0.9, 1.08]) }] }));
  const color = demandColor(zone.demand, colors);
  const cx = zone.x * MAP_WIDTH;
  const cy = zone.y * MAP_HEIGHT;
  return (
    <>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: cx * world.scale - size / 2, top: cy * world.scale - size / 2 }, pulse]}>
        <HeatZone size={size} color={color} intensity={INTENSITY[zone.demand]} />
      </Animated.View>
      <MapAnchor x={cx} y={cy} {...CHIP_BOX} pointerEvents="box-none">
        <View pointerEvents="box-none" style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <PressableScale
            haptic="selection"
            ripple={selected ? colors.rippleOnPrimary : true}
            disabled={!onSelect}
            onPress={() => onSelect?.(zone.id)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${zone.name}, ${demandLabel[zone.demand]}, ${formatNumber(zone.multiplier, 2)} times fares`}
            hitSlop={8}
            contentStyle={{ minHeight: 28, paddingHorizontal: spacing.sm + 2, borderRadius: radius.pill, justifyContent: 'center', backgroundColor: selected ? color : colors.surface, borderWidth: 1.5, borderColor: color }}
          >
            <Text variant="caption" weight="bold" style={{ color: selected ? colors.onPrimary : colors.text }} numberOfLines={1}>
              {selected || named ? `${zone.name}  ` : ''}
              {`×${formatNumber(zone.multiplier, 2)}`}
            </Text>
          </PressableScale>
        </View>
      </MapAnchor>
    </>
  );
}

function YouMarker({ x, y }: { x: number; y: number }) {
  const { colors, illustration } = useTheme();
  const t = useLoop({ duration: 2200 });
  const ring = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 1], [0.5, 0]), transform: [{ scale: interpolate(t.value, [0, 1], [0.6, 2.4]) }] }));
  return (
    <MapAnchor x={x * MAP_WIDTH} y={y * MAP_HEIGHT} width={YOU} height={YOU} pointerEvents="none">
      <Animated.View style={[{ position: 'absolute', width: YOU, height: YOU, borderRadius: YOU / 2, backgroundColor: withAlpha(colors.success, 0.5) }, ring]} />
      <CourierMarker size={YOU} palette={illustration} />
    </MapAnchor>
  );
}

function ZoneLayers({ zones, selectedId, onSelect, you, namedZones }: Pick<ZoneMapProps, 'zones' | 'selectedId' | 'onSelect' | 'you' | 'namedZones'>) {
  const { illustration, isDark } = useTheme();
  const { world } = useMapFrame();
  return (
    <>
      <CityMap variant={isDark ? 'dark' : 'light'} palette={illustration} width={world.width} height={world.height} />
      <MapLabels />
      {[...zones].sort((a, b) => Number(a.id === selectedId) - Number(b.id === selectedId)).map((z) => (
        <ZoneBlob key={z.id} zone={z} selected={z.id === selectedId} named={namedZones} onSelect={onSelect} />
      ))}
      {you ? <YouMarker x={you.x} y={you.y} /> : null}
    </>
  );
}

export type ZoneMapProps = {
  zones: readonly Zone[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  you?: { x: number; y: number };
  namedZones?: boolean;
  controls?: boolean;
  insets?: MapInsets;
  // Spoken map alternative, e.g. the hottest zone and its distance.
  summary?: string;
  style?: StyleProp<ViewStyle>;
};

export const zoneChipLabel = (zone: Zone) => `${zone.name}, ${demandLabel[zone.demand]} ×${formatNumber(zone.multiplier, 2)}`;

// Zone chips stand in for the map pins when the map is hidden from a screen reader.
function ZonePicker({ zones, selectedId, onSelect }: { zones: readonly Zone[]; selectedId?: string; onSelect: (id: string) => void }) {
  const { spacing, colors } = useTheme();
  return (
    <View accessibilityLabel="Demand zones" style={{ paddingVertical: spacing.sm, backgroundColor: colors.canvas }}>
      <HScroll>
        {zones.map((z) => (
          <Chip key={z.id} size="sm" label={zoneChipLabel(z)} selected={z.id === selectedId} onPress={() => onSelect(z.id)} />
        ))}
      </HScroll>
    </View>
  );
}

export function ZoneMap({ zones, selectedId, onSelect, you, namedZones, controls, insets, summary, style }: ZoneMapProps) {
  const { screenReader, tapAlternatives } = useA11y();
  const picker = onSelect && (screenReader || tapAlternatives) && zones.length > 0;
  const map = (
    <InteractiveMap content={CONTENT} controls={controls} insets={insets} summary={summary} style={picker ? { flex: 1 } : style}>
      <ZoneLayers zones={zones} selectedId={selectedId} onSelect={onSelect} you={you} namedZones={namedZones} />
    </InteractiveMap>
  );
  if (!picker) return map;
  return (
    <View style={style}>
      {map}
      <ZonePicker zones={zones} selectedId={selectedId} onSelect={onSelect} />
    </View>
  );
}

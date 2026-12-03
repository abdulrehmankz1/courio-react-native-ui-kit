import { View } from 'react-native';

import { MapAnchor } from '@/components/Map';
import { Text, useTheme } from '@/design-system';

const STREETS = [
  { text: 'Lafayette St', x: 236, y: 372 },
  { text: 'Bowery', x: 270, y: 160 },
  { text: 'Spring St', x: 70, y: 210 },
  { text: 'Canal St', x: 330, y: 450 },
] as const;

const WATER = { text: 'East River', x: 318, y: 424 } as const;

// Street and water names that stay a constant size while the map zooms.
export function MapLabels() {
  const { colors } = useTheme();
  const halo = { textShadowColor: colors.surface, textShadowRadius: 4, textShadowOffset: { width: 0, height: 0 } };
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }}>
      {STREETS.map((l) => (
        <MapAnchor key={l.text} x={l.x} y={l.y} width={96} height={18} pointerEvents="none">
          <Text variant="caption" color="textMuted" align="center" numberOfLines={1} style={halo}>
            {l.text}
          </Text>
        </MapAnchor>
      ))}
      <MapAnchor x={WATER.x} y={WATER.y} width={96} height={18} pointerEvents="none">
        <Text variant="caption" color="info" align="center" numberOfLines={1} style={halo}>
          {WATER.text}
        </Text>
      </MapAnchor>
    </View>
  );
}

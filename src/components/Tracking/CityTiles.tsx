import { memo } from 'react';
import { View } from 'react-native';

import type { MapWorld } from '@/components/Map';
import { useTheme } from '@/design-system';
import { CityMap } from '@/illustrations';

import { TILE } from './map-geometry';

// Tiles render at RES× their layout size and are scaled down, so they stay crisp when the map zooms in.
const RES = 2.5;
const TILES = [-1, 0, 1].flatMap((row) => [-1, 0, 1].map((col) => ({ row, col })));

export const CityTiles = memo(function CityTiles({ world }: { world: MapWorld }) {
  const { isDark, illustration } = useTheme();
  const w = TILE.width * world.scale;
  const h = TILE.height * world.scale;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: world.width, height: world.height }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {TILES.map(({ row, col }) => (
        <View
          key={`${row}${col}`}
          style={{
            position: 'absolute',
            left: (col + 1) * w + w / 2 - (w * RES) / 2,
            top: (row + 1) * h + h / 2 - (h * RES) / 2,
            width: w * RES,
            height: h * RES,
            transform: [{ scaleX: (col === 0 ? 1 : -1) / RES }, { scaleY: (row === 0 ? 1 : -1) / RES }],
          }}
        >
          <CityMap width={w * RES} height={h * RES} variant={isDark ? 'dark' : 'light'} palette={illustration} />
        </View>
      ))}
    </View>
  );
});

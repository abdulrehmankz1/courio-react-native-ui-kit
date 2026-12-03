import { View } from 'react-native';

import { MapAnchor } from '@/components/Map';
import { Text, useTheme } from '@/design-system';

import { toContent, type MapLabelSpec } from './map-geometry';

const W = 150;
const H = 22;

// Street, area and water names that keep a constant size while the map zooms.
export function MapLabel({ spec }: { spec: MapLabelSpec }) {
  const { colors } = useTheme();
  const at = toContent(spec.at);
  const area = spec.kind === 'area';
  return (
    <MapAnchor x={at.x} y={at.y} width={W} height={H} pointerEvents="none">
      <View style={{ width: W, height: H, alignItems: 'center', justifyContent: 'center', transform: spec.rotate ? [{ rotate: `${spec.rotate}deg` }] : undefined }}>
        <Text
          variant={area ? 'overline' : 'caption'}
          weight={area ? 'extrabold' : 'semibold'}
          uppercase={area}
          color={spec.kind === 'water' ? 'info' : area ? 'textMuted' : 'textSubtle'}
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          accessibilityElementsHidden
          style={{ textShadowColor: colors.canvas, textShadowRadius: 4, textShadowOffset: { width: 0, height: 0 }, fontStyle: spec.kind === 'water' ? 'italic' : 'normal' }}
        >
          {spec.text}
        </Text>
      </View>
    </MapAnchor>
  );
}

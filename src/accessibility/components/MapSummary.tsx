import { LocateFixed, Map as MapIcon, Minus, Plus } from 'lucide-react-native';
import { useMemo } from 'react';
import { StyleSheet, View, type AccessibilityActionEvent, type StyleProp, type ViewStyle } from 'react-native';

import { Button, Card, IconLabel, Row, Text, useTheme } from '@/design-system';

import { announce } from '../announce';
import { summarizeMap, type MapSummaryInput } from '../map-summary';

export type MapSummaryProps = {
  summary: MapSummaryInput | string;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onCenter?: () => void;
  centerLabel?: string;
  // overlay: an invisible element covering the map for screen readers; card: a visible text alternative.
  variant?: 'overlay' | 'card';
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export const MAP_ACTIONS = { zoomIn: 'zoomIn', zoomOut: 'zoomOut', center: 'center' } as const;

type MapAction = { name: string; label: string };

export function mapActions({ onZoomIn, onZoomOut, onCenter, centerLabel = 'Centre on courier' }: Pick<MapSummaryProps, 'onZoomIn' | 'onZoomOut' | 'onCenter' | 'centerLabel'>): MapAction[] {
  const list: (MapAction | null)[] = [
    onZoomIn ? { name: MAP_ACTIONS.zoomIn, label: 'Zoom in' } : null,
    onZoomOut ? { name: MAP_ACTIONS.zoomOut, label: 'Zoom out' } : null,
    onCenter ? { name: MAP_ACTIONS.center, label: centerLabel } : null,
  ];
  return list.filter((a): a is MapAction => !!a);
}

// Accessible text alternative to a map, with zoom and centre as screen-reader actions.
export function MapSummary({ summary, onZoomIn, onZoomOut, onCenter, centerLabel = 'Centre on courier', variant = 'overlay', style, testID }: MapSummaryProps) {
  const { spacing } = useTheme();
  const text = useMemo(() => (typeof summary === 'string' ? summary : summarizeMap(summary).text), [summary]);
  const actions = mapActions({ onZoomIn, onZoomOut, onCenter, centerLabel });
  const onAccessibilityAction = (e: AccessibilityActionEvent) => {
    const name = e.nativeEvent.actionName;
    if (name === MAP_ACTIONS.zoomIn) onZoomIn?.();
    else if (name === MAP_ACTIONS.zoomOut) onZoomOut?.();
    else if (name === MAP_ACTIONS.center) {
      onCenter?.();
      announce(text);
    } else if (name === 'activate') announce(text);
  };

  if (variant === 'overlay') {
    return (
      <View
        testID={testID}
        accessible
        accessibilityRole="summary"
        accessibilityLabel={`Map. ${text}`}
        accessibilityHint={actions.length ? 'Use actions to zoom or centre the map' : undefined}
        accessibilityActions={[{ name: 'activate', label: 'Read summary' }, ...actions]}
        onAccessibilityAction={onAccessibilityAction}
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, style]}
      />
    );
  }

  return (
    <View testID={testID} style={style}>
      <Card radius="lg" style={{ gap: spacing.md }}>
        <IconLabel icon={MapIcon} label="Map summary" variant="headline" iconColor="primary" />
        <Text variant="body" accessibilityLiveRegion="polite">
          {text}
        </Text>
        {actions.length ? (
          <Row gap="sm" wrap>
            {onZoomIn ? <Button label="Zoom in" leftIcon={Plus} size="sm" variant="secondary" fullWidth={false} onPress={onZoomIn} /> : null}
            {onZoomOut ? <Button label="Zoom out" leftIcon={Minus} size="sm" variant="secondary" fullWidth={false} onPress={onZoomOut} /> : null}
            {onCenter ? <Button label={centerLabel} leftIcon={LocateFixed} size="sm" variant="secondary" fullWidth={false} onPress={onCenter} /> : null}
          </Row>
        ) : null}
      </Card>
    </View>
  );
}

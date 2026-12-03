import { createRef } from 'react';
import { Text } from 'react-native';
import { isSharedValue, useSharedValue } from 'react-native-reanimated';

import { act, fireEvent, resetAppState, screen } from '@/test-utils';
import { renderScreen } from '@/test-utils/router';

import { InteractiveMap, MapAnchor, useMapScale, type InteractiveMapHandle } from '..';

const CONTENT = { width: 390, height: 600 };

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  resetAppState();
  jest.useRealTimers();
});

function Probe() {
  const zoom = useMapScale();
  return <Text testID="zoom">{isSharedValue(zoom) ? 'has-zoom' : 'none'}</Text>;
}

function FollowMap({ handle }: { handle?: React.Ref<InteractiveMapHandle> }) {
  const target = useSharedValue({ x: 100, y: 100 });
  return (
    <InteractiveMap content={CONTENT} target={target} defaultFollow controls ref={handle} testID="map" style={{ width: 390, height: 700 }}>
      <Probe />
      <MapAnchor x={10} y={10} width={20} height={20}>
        <Text>pin</Text>
      </MapAnchor>
    </InteractiveMap>
  );
}

async function measure() {
  await act(async () => {
    fireEvent(screen.getByTestId('map'), 'layout', { nativeEvent: { layout: { width: 390, height: 700, x: 0, y: 0 } } });
  });
}

describe('InteractiveMap', () => {
  test('renders content, anchors and the zoom controls', async () => {
    await renderScreen(<FollowMap />);
    await measure();
    expect(screen.getByLabelText('Zoom in')).toBeTruthy();
    expect(screen.getByLabelText('Zoom out')).toBeTruthy();
    expect(screen.getByText('pin')).toBeTruthy();
    expect(screen.getByTestId('zoom').props.children).toBe('has-zoom');
  });

  test('exposes recenter, zoomTo and reset on the imperative handle', async () => {
    const ref = createRef<InteractiveMapHandle>();
    await renderScreen(<FollowMap handle={ref} />);
    expect(ref.current).not.toBeNull();
    await act(async () => {
      ref.current?.zoomTo(2.5);
      ref.current?.recenter();
      ref.current?.reset();
    });
    expect(typeof ref.current?.recenter).toBe('function');
  });

  test('shows a Recenter button only when a target exists and follow is off', async () => {
    const view = (follow: boolean) => (
      <InteractiveMap content={CONTENT} target={{ get: () => ({ x: 0, y: 0 }) } as never} follow={follow} testID="map" style={{ width: 390, height: 700 }}>
        <Text>map</Text>
      </InteractiveMap>
    );
    await renderScreen(view(false));
    expect(screen.getByLabelText('Recenter')).toBeTruthy();
  });

  test('has no Recenter button without a follow target', async () => {
    await renderScreen(
      <InteractiveMap content={CONTENT} testID="map" style={{ width: 390, height: 700 }}>
        <Text>map</Text>
      </InteractiveMap>,
    );
    expect(screen.queryByLabelText('Recenter')).toBeNull();
  });
});

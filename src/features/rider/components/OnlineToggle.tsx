import { Power, Zap } from 'lucide-react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { Icon, PressableScale, useIsRTL, useTheme } from '@/design-system';
import { useSpringValue } from '@/motion';

// Track size, shared with the home skeleton.
export const ONLINE_TOGGLE = { width: 84, height: 48 } as const;
const WIDTH = ONLINE_TOGGLE.width;
const HEIGHT = ONLINE_TOGGLE.height;
const THUMB = HEIGHT - 8;

export type OnlineToggleProps = { online: boolean; onChange: (online: boolean) => void };

export function OnlineToggle({ online, onChange }: OnlineToggleProps) {
  const { colors } = useTheme();
  const t = useSpringValue(online ? 1 : 0, 'gentle');
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.value, [0, 1], [colors.sunken, colors.success]) }));
  // Transforms are physical, so the thumb travels left when the layout is mirrored.
  const travel = (WIDTH - THUMB - 8) * (useIsRTL() ? -1 : 1);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: t.value * travel }] }));
  return (
    <PressableScale radius={HEIGHT / 2}
      haptic={false}
      onPress={() => onChange(!online)}
      accessibilityRole="switch"
      accessibilityLabel="Online"
      accessibilityState={{ checked: online }}
      accessibilityHint={online ? 'Double tap to go offline' : 'Double tap to start receiving requests'}
      scaleTo={0.94}
    >
      <Animated.View style={[{ width: WIDTH, height: HEIGHT, borderRadius: HEIGHT / 2, padding: 4, justifyContent: 'center', borderWidth: 1, borderColor: colors.line }, track]}>
        <Animated.View testID="online-thumb" style={[{ width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }, thumb]}>
          <Icon icon={online ? Zap : Power} size="md" tint={online ? colors.success : colors.textMuted} />
        </Animated.View>
      </Animated.View>
    </PressableScale>
  );
}

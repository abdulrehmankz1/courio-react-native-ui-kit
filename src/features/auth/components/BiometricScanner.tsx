import { Check, Fingerprint } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { Icon, useTheme } from '@/design-system';
import { BiometricFrame, biometricGeometry, BiometricScanLine } from '@/illustrations';
import { useEntering, useLoop } from '@/motion';

import { biometric } from '../biometric';

const [VW, VH] = biometricGeometry.viewBox;

export function BiometricScanner({ width = 240, done }: { width?: number; done: boolean }) {
  const { illustration, colors, shadow } = useTheme();
  const entering = useEntering();
  const s = width / VW;
  const height = VH * s;
  const sweep = useLoop({ duration: 1500, reverse: true, enabled: !done });
  const { top, bottom, centerY } = biometricGeometry.scan;
  const line = useAnimatedStyle(() => ({
    opacity: done ? 0 : 1,
    transform: [{ translateY: interpolate(sweep.value, [0, 1], [top - centerY, bottom - centerY]) * s }],
  }));
  return (
    <View style={{ width, height }} accessible accessibilityRole="image" accessibilityLabel={done ? biometric.done : biometric.scanning}>
      {biometric.kind === 'face' ? (
        <BiometricFrame width={width} height={height} palette={illustration} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <Icon icon={Fingerprint} size={width * 0.5} color="primary" strokeWidth={1.5} />
        </View>
      )}
      <Animated.View style={[StyleSheet.absoluteFill, line]}>
        <BiometricScanLine width={width} height={height} palette={illustration} />
      </Animated.View>
      {done ? (
        <Animated.View
          entering={entering(0, 'zoom')}
          style={{ position: 'absolute', right: width * 0.24, bottom: height * 0.12, width: 40, height: 40, borderRadius: 20, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.surface, ...shadow('md') }}
        >
          <Icon icon={Check} size="md" tint={colors.onPrimary} strokeWidth={3} />
        </Animated.View>
      ) : null}
    </View>
  );
}

import { Bold, Contrast, Flashlight, Hand, Leaf, Pointer, RotateCcw, ScanEye, Shapes, Smartphone, Vibrate, Zap } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';

import { readDeviceAccessibility, matchDevice, useA11y, visualAlert } from '@/accessibility';
import { MotionPreview, SettingsGroup, SettingsRow } from '@/components';
import { Button, Card, IconLabel, Row, Screen, SegmentedControl, Tag, Text, toast, useTheme } from '@/design-system';
import { StaggerItem, useReduceMotion } from '@/motion';
import { usePreferencesStore, type ScreenReaderPreference, type TextSizePreference } from '@/store';

const sizes = [
  { value: 'default', label: 'Default' },
  { value: 'large', label: 'Large' },
  { value: 'xlarge', label: 'Largest' },
] as const satisfies readonly { value: TextSizePreference; label: string }[];

const readerModes = [
  { value: 'auto', label: 'Auto' },
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
] as const satisfies readonly { value: ScreenReaderPreference; label: string }[];

// Screen reader mode turns these on together; each can still be switched off on its own.
export const SCREEN_READER_BUNDLE = { screenReaderMode: 'on', tapAlternatives: true, statusIcons: true, screenReaderPromptSeen: true } as const;

export function AccessibilityPreview() {
  const { spacing } = useTheme();
  const { tapAlternatives } = useA11y();
  return (
    <Card variant="peach" radius="lg" style={{ gap: spacing.sm }}>
      <Row justify="between">
        <Text variant="overline" color="primaryDeep" uppercase>
          Preview
        </Text>
        <Tag label="On time" tone="success" />
      </Row>
      <Text variant="title2" accessibilityRole="text">
        Your parcel is 8 minutes away
      </Text>
      <Text variant="body" color="textMuted">
        Sam is riding along 5th Avenue and will hand it over at the front desk.
      </Text>
      <Row gap="sm" wrap>
        <Tag label="Fragile" tone="warning" />
        <Tag label="Paid" tone="info" />
      </Row>
      <Button label={tapAlternatives ? 'Confirm handover' : 'Swipe to confirm handover'} size="md" inert />
    </Card>
  );
}

export function ScreenReaderSuggestion() {
  const { spacing } = useTheme();
  const { deviceScreenReader } = useA11y();
  const { mode, seen, setAccessibility } = usePreferencesStore(useShallow((s) => ({ mode: s.screenReaderMode, seen: s.screenReaderPromptSeen, setAccessibility: s.setAccessibility })));
  if (!deviceScreenReader || seen || mode === 'on') return null;
  return (
    <Card variant="outlined" radius="lg" style={{ gap: spacing.md }}>
      <IconLabel
        icon={ScanEye}
        iconColor="primary"
        variant="headline"
        label={
          <Text variant="headline" accessibilityRole="header">
            Turn on screen reader mode?
          </Text>
        }
      />
      <Text variant="body" color="textMuted">
        We noticed a screen reader. This mode swaps swipe and hold gestures for buttons, adds status icons and reads live updates aloud.
      </Text>
      <Row gap="sm" wrap>
        <Button label="Turn on" size="sm" fullWidth={false} onPress={() => {
          setAccessibility(SCREEN_READER_BUNDLE);
          toast.success('Screen reader mode is on');
        }} />
        <Button label="Not now" size="sm" variant="ghost" fullWidth={false} onPress={() => setAccessibility({ screenReaderPromptSeen: true })} />
      </Row>
    </Card>
  );
}

export function AccessibilityScreen() {
  const { spacing } = useTheme();
  const reduced = useReduceMotion();
  const flags = useA11y();
  const p = usePreferencesStore(
    useShallow((s) => ({
      textSize: s.textSize,
      motion: s.motion,
      haptics: s.haptics,
      screenReaderMode: s.screenReaderMode,
      boldText: s.boldText,
      highContrast: s.highContrast,
      largerTargets: s.largerTargets,
      tapAlternatives: s.tapAlternatives,
      visualAlerts: s.visualAlerts,
      simpleMode: s.simpleMode,
      statusIcons: s.statusIcons,
    })),
  );
  const actions = usePreferencesStore(useShallow((s) => ({ setTextSize: s.setTextSize, setMotion: s.setMotion, setHaptics: s.setHaptics, set: s.setAccessibility, setSimpleMode: s.setSimpleMode, reset: s.resetAccessibility })));

  const matchMyDevice = async () => {
    const device = await readDeviceAccessibility();
    actions.set({ ...matchDevice(device), screenReaderPromptSeen: true });
    actions.setMotion('system');
    toast.success('Matched your device', device.screenReader ? 'Screen reader detected and followed.' : 'Bold text, contrast and motion follow your device.');
  };

  const readerFooter = `${flags.deviceScreenReader ? 'A screen reader is running on this device.' : 'No screen reader detected.'} ${p.screenReaderMode === 'auto' ? 'Auto follows it.' : ''}`.trim();

  return (
    <Screen header={{ title: 'Accessibility', variant: 'large', back: true }} gap="xl">
      <StaggerItem index={0} style={{ gap: spacing.md }}>
        <ScreenReaderSuggestion />
        <AccessibilityPreview />
        <Text variant="title3">Text size</Text>
        <SegmentedControl options={sizes} value={p.textSize} onChange={actions.setTextSize} accessibilityLabel="Text size" />
        <Button label="Match my device" leftIcon={Smartphone} variant="secondary" onPress={matchMyDevice} accessibilityHint="Copies screen reader, bold text, contrast and motion settings from your phone" />
      </StaggerItem>

      <StaggerItem index={1} style={{ gap: spacing.md }}>
        <Text variant="title3">Vision & screen reader</Text>
        <SegmentedControl options={readerModes} value={p.screenReaderMode} onChange={(screenReaderMode) => actions.set({ screenReaderMode, screenReaderPromptSeen: true })} accessibilityLabel="Screen reader mode" />
        <Text variant="footnote" color="textSubtle">
          {readerFooter}
        </Text>
        <SettingsGroup footer="High contrast raises text to 7:1 and borders to 4.5:1 against their background.">
          <SettingsRow type="toggle" icon={Bold} title="Bold text" subtitle="Heavier letters across the app" value={p.boldText} onValueChange={(boldText) => actions.set({ boldText })} />
          <SettingsRow type="toggle" icon={Contrast} title="High contrast" subtitle="Darker text, stronger borders and buttons" value={p.highContrast} onValueChange={(highContrast) => actions.set({ highContrast })} />
          <SettingsRow type="toggle" icon={Shapes} title="Status icons" subtitle={flags.statusIcons && !p.statusIcons ? "Already on with high contrast or a screen reader" : "Show an icon with every status colour"} value={p.statusIcons} onValueChange={(statusIcons) => actions.set({ statusIcons })} />
        </SettingsGroup>
      </StaggerItem>

      <StaggerItem index={2} style={{ gap: spacing.md }}>
        <Text variant="title3">Motor</Text>
        <SettingsGroup>
          <SettingsRow type="toggle" icon={Pointer} title="Larger targets" subtitle="Every button and row is at least 56 points" value={p.largerTargets} onValueChange={(largerTargets) => actions.set({ largerTargets })} />
          <SettingsRow type="toggle" icon={Hand} title="Tap instead of swipe or hold" subtitle={flags.tapAlternatives && !p.tapAlternatives ? "Already on while a screen reader is in use" : "Swipe-to-pay and hold-to-confirm become one button"} value={p.tapAlternatives} onValueChange={(tapAlternatives) => actions.set({ tapAlternatives })} />
          <SettingsRow type="toggle" icon={Vibrate} title="Haptic feedback" subtitle="Small vibrations when you tap and confirm" value={p.haptics} onValueChange={actions.setHaptics} />
        </SettingsGroup>
      </StaggerItem>

      <StaggerItem index={3} style={{ gap: spacing.md }}>
        <Text variant="title3">Hearing</Text>
        <SettingsGroup footer="Arrivals, messages and payment sounds also flash the screen edge and show a caption.">
          <SettingsRow type="toggle" icon={Flashlight} title="Visual alerts" subtitle="See every sound and vibration" value={p.visualAlerts} onValueChange={(visualAlerts) => actions.set({ visualAlerts })} />
        </SettingsGroup>
        {p.visualAlerts ? <Button label="Test visual alert" variant="ghost" size="sm" onPress={() => visualAlert('Your courier is here', { tone: 'info' })} /> : null}
      </StaggerItem>

      <StaggerItem index={4} style={{ gap: spacing.md }}>
        <Text variant="title3">Cognitive</Text>
        <SettingsGroup footer={p.motion === 'system' ? `Following your device setting: reduce motion is ${reduced ? 'on' : 'off'}.` : 'Overrides your device setting.'}>
          <SettingsRow type="toggle" icon={Leaf} title="Simple mode" subtitle="No looping animations, calmer screens and longer messages" value={p.simpleMode} onValueChange={actions.setSimpleMode} />
          <SettingsRow type="toggle" icon={Zap} title="Reduce motion" subtitle="Swap springs and slides for quick fades" value={reduced} onValueChange={(v) => actions.setMotion(v ? 'reduced' : 'full')} />
        </SettingsGroup>
        <MotionPreview />
        {p.motion !== 'system' ? (
          <Button label="Match device motion setting" variant="ghost" size="sm" onPress={() => {
            actions.setMotion('system');
            toast.info('Following your device');
          }} />
        ) : null}
        <Button label="Reset accessibility settings" leftIcon={RotateCcw} variant="ghost" size="sm" onPress={() => {
          actions.reset();
          toast.info('Accessibility settings reset');
        }} />
      </StaggerItem>
    </Screen>
  );
}

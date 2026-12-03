import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { registerAnnouncerHost, useAnnouncer } from '../announce';
import { startDeviceAccessibility } from '../device';
import { useHandoffAnnouncements } from '../order-announcements';
import { VisualAlertHost } from './VisualAlertHost';

// Live text is cleared after this so a stale sentence is not found while swiping through the screen.
export const LIVE_TEXT_MS = 5000;
const ZERO_WIDTH = String.fromCharCode(0x200b);

// Root-level: polite/assertive live region (Android, web), OS setting listeners, handoff speech and visual alerts.
export function LiveAnnouncer() {
  const current = useAnnouncer((s) => s.current);
  const [cleared, setCleared] = useState<number | null>(null);
  useHandoffAnnouncements();

  useEffect(() => {
    startDeviceAccessibility();
    return registerAnnouncerHost();
  }, []);

  useEffect(() => {
    if (!current) return;
    const t = setTimeout(() => setCleared(current.id), LIVE_TEXT_MS);
    return () => clearTimeout(t);
  }, [current]);

  // A zero-width mark alternates so the same sentence twice still counts as a change.
  const text = current && cleared !== current.id ? current.message + (current.id % 2 ? ZERO_WIDTH : '') : '';

  const assertive = current?.priority === 'high';
  return (
    <>
      {Platform.OS === 'ios' ? null : (
        <View pointerEvents="none" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', left: 0, top: 0 }}>
          <Text testID="live-announcer" accessibilityLiveRegion={assertive ? 'assertive' : 'polite'} aria-live={assertive ? 'assertive' : 'polite'} style={{ color: 'transparent' }}>
            {text}
          </Text>
        </View>
      )}
      <VisualAlertHost />
    </>
  );
}

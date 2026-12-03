import { Camera, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon, IconButton, PressableScale, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { ParcelBox, type ParcelSize } from '@/illustrations';
import { easings, haptic, useEntering, useExiting, useLayoutTransition } from '@/motion';

export type MockPhoto = { id: string; uploaded: boolean };

const VARIANTS: readonly ParcelSize[] = ['medium', 'small', 'large'];
const UPLOAD_MS = 1300;
const TILE = 96;

export function usePhotoUploads(max = 4) {
  const [photos, setPhotos] = useState<MockPhoto[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);
  const add = () => {
    if (photos.length >= max) return;
    const id = `photo_${Date.now()}`;
    setPhotos((p) => [...p, { id, uploaded: false }]);
    timers.current.push(
      setTimeout(() => {
        haptic('success');
        setPhotos((p) => p.map((x) => (x.id === id ? { ...x, uploaded: true } : x)));
      }, UPLOAD_MS),
    );
  };
  const remove = (id: string) => setPhotos((p) => p.filter((x) => x.id !== id));
  return { photos, add, remove, max, uploading: photos.some((p) => !p.uploaded) };
}

function UploadBar() {
  const { colors } = useTheme();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withTiming(1, { duration: UPLOAD_MS, easing: easings.standard });
  }, [p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View accessibilityRole="progressbar" accessibilityLabel="Uploading photo" style={{ height: 4, borderRadius: 2, backgroundColor: colors.surface, overflow: 'hidden' }}>
      <Animated.View style={[{ height: 4, backgroundColor: colors.primaryStrong }, fill]} />
    </View>
  );
}

function Tile({ photo, index, onRemove }: { photo: MockPhoto; index: number; onRemove: () => void }) {
  const { colors, spacing, radius, illustration } = useTheme();
  const entering = useEntering();
  const exiting = useExiting();
  return (
    <Animated.View
      entering={entering(0, 'zoom')}
      exiting={exiting}
      style={{ width: TILE, height: TILE, borderRadius: radius.md, backgroundColor: colors.peach, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}
    >
      <ParcelBox variant={VARIANTS[index % VARIANTS.length]} size={TILE * 0.9} palette={illustration} accessibilityLabel={`Photo ${index + 1}${photo.uploaded ? '' : ', uploading'}`} />
      {photo.uploaded ? null : (
        <View style={{ position: 'absolute', left: spacing.sm, right: spacing.sm, bottom: spacing.sm }}>
          <UploadBar />
        </View>
      )}
      <View style={{ position: 'absolute', top: 2, end: 2 }}>
        <IconButton icon={X} label={`Remove photo ${index + 1}`} size="sm" variant="surface" onPress={onRemove} />
      </View>
    </Animated.View>
  );
}

export function PhotoPicker({ uploads, label = 'Photos', helper, error }: { uploads: ReturnType<typeof usePhotoUploads>; label?: string; helper?: string; error?: string }) {
  const { colors, spacing, radius, layout } = useTheme();
  const transition = useLayoutTransition();
  const full = uploads.photos.length >= uploads.max;
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="subhead" weight="semibold">
        {label} · {uploads.photos.length}/{uploads.max}
      </Text>
      <Animated.View layout={transition} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {uploads.photos.map((p, i) => (
          <Tile key={p.id} photo={p} index={i} onRemove={() => uploads.remove(p.id)} />
        ))}
        {full ? null : (
          <PressableScale
            onPress={uploads.add}
            accessibilityLabel="Add a photo"
            accessibilityHint="Opens the camera in the full app; this demo adds a sample photo"
            contentStyle={{
              width: TILE,
              height: TILE,
              borderRadius: radius.md,
              borderWidth: layout.focusRingWidth,
              borderStyle: 'dashed',
              borderColor: error ? colors.danger : colors.control,
              alignItems: 'center',
              justifyContent: 'center',
              gap: spacing.xs,
            }}
          >
            <Icon icon={Camera} size="lg" color={error ? 'danger' : 'primary'} />
            <Text variant="footnote" color={error ? 'danger' : 'textMuted'}>
              Add photo
            </Text>
          </PressableScale>
        )}
      </Animated.View>
      {error || helper ? (
        <Text variant="footnote" color={error ? 'danger' : 'textMuted'} accessibilityLiveRegion={error ? 'polite' : 'none'}>
          {error ?? helper}
        </Text>
      ) : null}
    </View>
  );
}

// Loading twin: label line, the empty add tile and the helper line.
export function PhotoPickerSkeleton({ helper = true }: { helper?: boolean }) {
  const { spacing, radius } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <SkeletonLine variant="subhead" width={90} />
      <Skeleton width={TILE} height={TILE} radius={radius.md} />
      {helper ? <SkeletonLine variant="footnote" width="80%" /> : null}
    </View>
  );
}

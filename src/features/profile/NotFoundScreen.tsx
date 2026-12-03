import { router, usePathname } from 'expo-router';
import { House, PackageSearch, Search } from 'lucide-react-native';

import { Button, Screen, Text, useTheme } from '@/design-system';
import { NotFound404 } from '@/illustrations';
import { StaggerItem } from '@/motion';

export function NotFoundScreen() {
  const { colors, spacing, radius, illustration } = useTheme();
  const path = usePathname();
  return (
    <Screen
      scroll={false}
      header={false}
      gap="md"
      footer={
        <>
          <Button label="Back to home" leftIcon={House} onPress={() => router.replace('/home')} />
          <Button label="Track a parcel" variant="outline" leftIcon={PackageSearch} onPress={() => router.push('/track/guest')} />
          <Button label="Search Courio" variant="ghost" leftIcon={Search} onPress={() => router.push('/search')} />
        </>
      }
    >
      <StaggerItem index={0} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md }}>
        <NotFound404 palette={illustration} height={220} />
        <Text variant="title1" align="center">
          This page took a wrong turn
        </Text>
        <Text variant="body" color="textMuted" align="center">
          The link may be old, or the page was moved. Let us get you back on route.
        </Text>
        {path && path !== '/' ? (
          <Text variant="footnote" color="textSubtle" numberOfLines={1} style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.pill, backgroundColor: colors.sunken, overflow: 'hidden' }}>
            {path}
          </Text>
        ) : null}
      </StaggerItem>
    </Screen>
  );
}

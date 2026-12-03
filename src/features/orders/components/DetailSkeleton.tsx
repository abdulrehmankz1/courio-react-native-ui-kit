import { View } from 'react-native';

import { CourierCardSkeleton, RouteStopsSkeleton, SectionHeader, TimelineSkeleton } from '@/components';
import { Card, ListGroup, ListRowSkeleton, SkeletonLine, TagSkeleton, useTheme } from '@/design-system';

// Status headline block shared by the order screens: tag, title1 and a body line.
export function OrderHeadlineSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <TagSkeleton width={96} />
      <SkeletonLine variant="title1" width="72%" />
      <SkeletonLine variant="body" width="55%" />
    </View>
  );
}

// Mirrors OrderDetailScreen: headline, courier card, journey, route and the parcel, recipient and payment groups.
export function DetailSkeleton() {
  const { spacing } = useTheme();
  return (
    <>
      <OrderHeadlineSkeleton />
      <Card>
        <CourierCardSkeleton actions={2} />
      </Card>
      <View style={{ gap: spacing.md }}>
        <SectionHeader title="Journey" />
        <Card>
          <TimelineSkeleton />
        </Card>
      </View>
      <Card>
        <RouteStopsSkeleton />
      </Card>
      <ListGroup title="Parcel">
        <ListRowSkeleton icon={false} subtitle={false} value />
        <ListRowSkeleton icon={false} subtitle={false} value />
      </ListGroup>
      <ListGroup title="Recipient">
        <ListRowSkeleton icon={false} />
      </ListGroup>
      <ListGroup title="Payment">
        <ListRowSkeleton icon={false} subtitle={false} value />
      </ListGroup>
    </>
  );
}

import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Text, useTheme } from '@/design-system';
import * as Art from '@/illustrations';

import type { ShowcaseSection } from '../types';

type Piece = { name: string; render: (p: Art.Palette) => ReactNode };

const scenes: Piece[] = [
  { name: 'EmptyOrders', render: (p) => <Art.EmptyOrders palette={p} height={84} /> },
  { name: 'EmptyNotifications', render: (p) => <Art.EmptyNotifications palette={p} height={84} /> },
  { name: 'EmptySearch', render: (p) => <Art.EmptySearch palette={p} height={84} /> },
  { name: 'Offline', render: (p) => <Art.Offline palette={p} height={84} /> },
  { name: 'NotFound404', render: (p) => <Art.NotFound404 palette={p} height={84} /> },
  { name: 'ErrorGeneric', render: (p) => <Art.ErrorGeneric palette={p} height={84} /> },
  { name: 'Maintenance', render: (p) => <Art.Maintenance palette={p} height={84} /> },
  { name: 'UpdateRequired', render: (p) => <Art.UpdateRequired palette={p} height={84} /> },
  { name: 'Success', render: (p) => <Art.Success palette={p} height={84} /> },
  { name: 'Celebration', render: (p) => <Art.Celebration palette={p} height={84} /> },
  { name: 'Referral', render: (p) => <Art.Referral palette={p} height={84} /> },
  { name: 'Rewards', render: (p) => <Art.Rewards palette={p} height={84} /> },
  { name: 'WalletScene', render: (p) => <Art.WalletScene palette={p} height={84} /> },
  { name: 'SecurityShield', render: (p) => <Art.SecurityShield palette={p} height={84} /> },
  { name: 'DocumentsKYC', render: (p) => <Art.DocumentsKYC palette={p} height={84} /> },
  { name: 'Support', render: (p) => <Art.Support palette={p} height={84} /> },
  { name: 'Biometric', render: (p) => <Art.Biometric palette={p} height={84} /> },
  { name: 'LocationScene', render: (p) => <Art.LocationScene palette={p} height={84} /> },
  { name: 'NotificationScene', render: (p) => <Art.NotificationScene palette={p} height={84} /> },
];

const brand: Piece[] = [
  { name: 'Logo', render: (p) => <Art.Logo palette={p} size={72} /> },
  { name: 'Wordmark', render: (p) => <Art.Wordmark palette={p} width={120} /> },
  { name: 'LogoLockup', render: (p) => <Art.LogoLockup palette={p} width={140} /> },
  { name: 'CourierHero', render: (p) => <Art.CourierHero palette={p} width={150} /> },
  { name: 'Truck', render: (p) => <Art.Truck palette={p} width={120} /> },
  { name: 'Clock', render: (p) => <Art.Clock palette={p} size={64} /> },
  { name: 'Scooter', render: (p) => <Art.Scooter palette={p} height={84} /> },
  { name: 'OnboardSend', render: (p) => <Art.OnboardSend palette={p} height={84} /> },
  { name: 'OnboardTrack', render: (p) => <Art.OnboardTrack palette={p} height={84} /> },
  { name: 'OnboardDeliver', render: (p) => <Art.OnboardDeliver palette={p} height={84} /> },
];

const objects: Piece[] = [
  { name: 'ParcelSmall', render: (p) => <Art.ParcelSmall palette={p} size={72} /> },
  { name: 'ParcelMedium', render: (p) => <Art.ParcelMedium palette={p} size={72} /> },
  { name: 'ParcelLarge', render: (p) => <Art.ParcelLarge palette={p} size={72} /> },
  { name: 'MapPin drop', render: (p) => <Art.MapPin palette={p} kind="drop" height={72} /> },
  { name: 'MapPin pickup', render: (p) => <Art.MapPin palette={p} kind="pickup" height={72} /> },
  { name: 'CourierMarker', render: (p) => <Art.CourierMarker palette={p} size={64} /> },
  { name: 'ServiceRide', render: (p) => <Art.ServiceRide palette={p} size={64} /> },
  { name: 'ServiceCourier', render: (p) => <Art.ServiceCourier palette={p} size={64} /> },
  { name: 'ServiceTruck', render: (p) => <Art.ServiceTruck palette={p} size={64} /> },
  { name: 'ServiceMoving', render: (p) => <Art.ServiceMoving palette={p} size={64} /> },
  { name: 'ServiceInternational', render: (p) => <Art.ServiceInternational palette={p} size={64} /> },
  { name: 'ServiceLocker', render: (p) => <Art.ServiceLocker palette={p} size={64} /> },
  { name: 'VehicleBike', render: (p) => <Art.VehicleBike palette={p} size={64} /> },
  { name: 'VehicleVan', render: (p) => <Art.VehicleVan palette={p} size={64} /> },
  ...Art.avatars.map((A, i) => ({ name: `Avatar${i + 1}`, render: (p: Art.Palette) => <A palette={p} size={64} /> })),
];

function Grid({ pieces }: { pieces: readonly Piece[] }) {
  const { colors, spacing, radius, illustration } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
      {pieces.map((piece) => (
        <View key={piece.name} style={{ width: '47%', flexGrow: 1, gap: spacing.sm, alignItems: 'center', padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.sunken }}>
          <View style={{ height: 88, alignItems: 'center', justifyContent: 'center' }}>{piece.render(illustration)}</View>
          <Text variant="caption" color="textMuted" numberOfLines={1}>
            {piece.name}
          </Text>
        </View>
      ))}
    </View>
  );
}

const demo = (pieces: readonly Piece[]) =>
  function IllustrationGrid() {
    return <Grid pieces={pieces} />;
  };

export const illustrations: ShowcaseSection = {
  id: 'illustrations',
  title: 'Illustrations',
  subtitle: 'Original SVG art that follows the active theme.',
  entries: [
    { id: 'scenes', title: 'State scenes', note: 'Pass palette={useTheme().illustration}.', Demo: demo(scenes) },
    { id: 'brand', title: 'Brand and hero art', Demo: demo(brand) },
    { id: 'objects', title: 'Objects, services and avatars', Demo: demo(objects) },
  ],
};

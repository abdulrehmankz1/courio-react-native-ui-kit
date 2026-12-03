import { router } from 'expo-router';
import { BadgeCheck, Bike, Car, Clock, FileCheck2, ShieldCheck, Wrench, Truck } from 'lucide-react-native';
import { View } from 'react-native';

import { AsyncScreen } from '@/components';
import { ActionSheet, Button, ButtonSkeleton, Card, ListGroup, ListRow, ListRowSkeleton, Skeleton, SkeletonLine, Tag, TagSkeleton, Text, toast, type Tone, useDisclosure, useTextMetrics, useTheme } from '@/design-system';
import { vehicleIcons } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { formatDate, getRiderDocuments, getRiderVehicles, useService, type RiderDocument, type RiderVehicle, type VehicleType } from '@/services';
import { Screen } from '@/design-system';
import { useRiderStore } from '@/store';

import { DOCUMENT_STATUS } from './components/DocumentRow';
import { daysUntil, registrationSummary, withDocumentStatus } from './logic';

const TYPE_LABEL: Record<VehicleType, string> = { bike: 'Scooter or bike', car: 'Car', van: 'Van', truck: 'Truck' };
const SWITCHABLE: readonly VehicleType[] = ['bike', 'car', 'van'];
const TYPE_ICON = { bike: Bike, car: Car, van: Truck, truck: Truck } as const;
const ART = 112;

// Mirrors VehicleBody: vehicle card, specs group and paperwork rows with their status tags.
function VehicleSkeleton() {
  const { spacing } = useTheme();
  const plate = useTextMetrics('callout').lineBox + spacing.xs * 2 + 4;
  return (
    <View style={{ gap: spacing.xl }}>
      <Card variant="peach" style={{ alignItems: 'center', gap: spacing.md }}>
        <Skeleton circle={ART} />
        <View style={{ alignItems: 'center', gap: spacing.xs, alignSelf: 'stretch' }}>
          <SkeletonLine variant="title2" width="50%" align="center" />
          <Skeleton width={110} height={plate} radius="sm" />
        </View>
        <TagSkeleton width={120} />
      </Card>
      <View style={{ gap: spacing.sm }}>
        <SkeletonLine variant="overline" width={60} />
        <ListGroup>
          {[0, 1, 2, 3].map((i) => (
            <ListRowSkeleton key={i} icon={false} subtitle={false} value />
          ))}
        </ListGroup>
      </View>
      <View style={{ gap: spacing.sm }}>
        <SkeletonLine variant="overline" width={80} />
        <ListGroup>
          {[0, 1, 2].map((i) => (
            <ListRowSkeleton key={i} trailing="tag" />
          ))}
          <ListRowSkeleton icon={false} subtitle={false} />
        </ListGroup>
      </View>
    </View>
  );
}

function expiryTag(iso: string): { label: string; tone: Tone } {
  const days = daysUntil(iso);
  if (days < 0) return { label: 'Expired', tone: 'danger' };
  if (days <= 30) return { label: `${days} days left`, tone: 'warning' };
  return { label: 'Valid', tone: 'success' };
}

// Expiry only means something once the document itself is verified.
function PaperRow({ title, icon, iso, prefix, status }: { title: string; icon: typeof ShieldCheck; iso: string; prefix: string; status?: RiderDocument['status'] }) {
  const tag = status && status !== 'approved' ? DOCUMENT_STATUS[status] : expiryTag(iso);
  return <ListRow title={title} subtitle={`${prefix} ${formatDate(iso, { year: true }).replace(/ /g, '\u00A0')}`} icon={icon} right={<Tag label={tag.label} tone={tag.tone} />} />;
}

function VehicleBody({ vehicles }: { vehicles: RiderVehicle[] }) {
  const { colors, spacing, radius, illustration } = useTheme();
  const verified = vehicles[0];
  const chosen = useRiderStore((s) => s.vehicle);
  const local = useRiderStore((s) => s.documents);
  const chooseVehicle = useRiderStore((s) => s.chooseVehicle);
  const vehicle = vehicles.find((v) => v.type === chosen) ?? verified;
  const active = vehicle.type === verified.type;
  const sheet = useDisclosure();
  const Art = vehicleIcons[vehicle.type];
  const api = useService(getRiderDocuments, []);
  const docs = api.data ? withDocumentStatus(api.data, local) : undefined;
  const registration = registrationSummary(docs);
  const regTag = registration ? DOCUMENT_STATUS[registration.status] : null;
  const insurance = docs?.find((d) => d.kind === 'insurance')?.status;

  return (
    <Screen header={{ title: 'Vehicle', back: true }} gap="xl" footer={<Button label="Change vehicle" variant="outline" onPress={sheet.open} />}>
      <StaggerItem index={0}>
        <Card variant="peach" style={{ alignItems: 'center', gap: spacing.md }}>
          <Art size={ART} palette={illustration} />
          <View style={{ alignItems: 'center', gap: spacing.xs }}>
            <Text variant="title2">{vehicle.name}</Text>
            <View style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.text, backgroundColor: colors.surface }}>
              <Text variant="callout" weight="extrabold" tabular ltr>
                {vehicle.plate}
              </Text>
            </View>
          </View>
          <View style={{ alignSelf: 'center' }}>
            {active ? <Tag label="Active vehicle" tone="success" icon={BadgeCheck} /> : <Tag label="Pending verification" tone="warning" icon={Clock} />}
          </View>
        </Card>
      </StaggerItem>
      <StaggerItem index={1}>
        <ListGroup title="Specs">
          <ListRow title="Type" value={TYPE_LABEL[vehicle.type]} />
          <ListRow title="Model year" value={String(vehicle.year)} />
          <ListRow title="Carries up to" value={`${vehicle.capacityKg} kg`} />
          <ListRow title="Largest parcel" value={vehicle.maxSize} />
        </ListGroup>
      </StaggerItem>
      <StaggerItem index={2}>
        <ListGroup title="Paperwork">
          <PaperRow title="Insurance" icon={ShieldCheck} iso={vehicle.insuranceExpires} prefix={`${vehicle.insuranceProvider} · expires`} status={insurance} />
          <ListRow title="Registration" subtitle={registration?.message ?? 'Checking status…'} icon={FileCheck2} right={regTag ? <Tag label={regTag.label} tone={regTag.tone} /> : <TagSkeleton width={64} />} onPress={() => router.push('/rider/documents')} />
          <PaperRow title="Safety inspection" icon={Wrench} iso={vehicle.inspectionDue} prefix="Due" />
          <ListRow title="Update documents" chevron onPress={() => router.push('/rider/documents')} />
        </ListGroup>
      </StaggerItem>
      <ActionSheet
        visible={sheet.visible}
        onClose={sheet.close}
        title="Change vehicle"
        message="New vehicles need their paperwork verified before you can go online."
        options={SWITCHABLE.filter((t) => vehicles.some((v) => v.type === t)).map((t) => ({
          label: TYPE_LABEL[t],
          icon: TYPE_ICON[t],
          disabled: t === vehicle.type,
          onPress: () => {
            chooseVehicle(t, verified.type);
            toast.success(`${TYPE_LABEL[t]} selected`, t === verified.type ? undefined : 'Upload its registration and insurance to finish');
          },
        }))}
      />
    </Screen>
  );
}

export function RiderVehicleScreen() {
  const state = useService(getRiderVehicles, []);
  return (
    <AsyncScreen state={state} header={{ title: 'Vehicle', back: true }} skeleton={<VehicleSkeleton />} loadingFooter={<ButtonSkeleton />}>
      {(vehicles) => <VehicleBody vehicles={vehicles} />}
    </AsyncScreen>
  );
}

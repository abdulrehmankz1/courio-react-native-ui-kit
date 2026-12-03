import { LayoutTemplate, Repeat } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ListScreen } from '@/components';
import { Button, Card, goBack, IconLabel, Skeleton, SkeletonLine, Tag, Text, toast, useTextMetrics, useTheme } from '@/design-system';
import { ParcelBox } from '@/illustrations';
import { type Address, getAddresses, getTemplates, isServiceError, type ParcelTemplate, saveTemplate } from '@/services';
import { useSendDraftStore } from '@/store';

import { sizeSpec, templateFromDraft } from './send-logic';

type Row = ParcelTemplate & { dropAddress?: Address };

const loadTemplates = async (): Promise<Row[]> => {
  const [templates, addresses] = await Promise.all([getTemplates(), getAddresses()]);
  return templates.map((t) => ({ ...t, dropAddress: addresses.find((a) => a.id === t.dropAddressId) }));
};

// Parcel art tile shared by the card and its skeleton.
const TEMPLATE_ART = 72;

function TemplateCard({ t }: { t: Row }) {
  const { colors, spacing, radius, illustration } = useTheme();
  const spec = sizeSpec(t.package.size);
  const use = () => {
    const s = useSendDraftStore.getState();
    s.setPackage(t.package);
    s.setVehicle(`veh_${t.vehicle}`);
    if (t.dropAddress) s.setDrop(t.dropAddress);
    toast.success(`${t.name} applied`, 'Parcel and vehicle are filled in');
    goBack();
  };
  return (
    <Card padding="lg">
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ width: TEMPLATE_ART, height: TEMPLATE_ART, borderRadius: radius.md, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' }}>
          <ParcelBox variant={spec.art} size={68} palette={illustration} />
        </View>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text variant="headline" numberOfLines={2}>
            {t.name}
          </Text>
          <Text variant="footnote" color="textMuted">
            {spec.label} · {t.package.weightKg} kg · {t.vehicle[0].toUpperCase() + t.vehicle.slice(1)}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
            {t.package.fragile ? <Tag label="Fragile" tone="warning" /> : null}
            {t.dropAddress ? <Tag label={`To ${t.dropAddress.label}`} tone="neutral" /> : null}
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md }}>
        <IconLabel icon={Repeat} variant="caption" color="textSubtle" label={`Used ${t.usedCount} times`} />
        <Button label="Use template" size="sm" variant="secondary" fullWidth={false} onPress={use} />
      </View>
    </Card>
  );
}

function TemplateCardSkeleton() {
  const { spacing, radius, layout: touch } = useTheme();
  const tag = useTextMetrics('footnote').lineBox + spacing.xs * 2;
  return (
    <Card padding="lg">
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Skeleton width={TEMPLATE_ART} height={TEMPLATE_ART} radius={radius.md} />
        <View style={{ flex: 1, gap: spacing.xs }}>
          <SkeletonLine variant="headline" width="60%" />
          <SkeletonLine variant="footnote" width="80%" />
          <Skeleton width={88} height={tag} radius="pill" />
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md }}>
        <SkeletonLine variant="caption" width={96} />
        <Skeleton width={120} height={touch.buttonHeight.sm} radius="pill" />
      </View>
    </Card>
  );
}

function TemplatesSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }} accessibilityLabel="Loading saved parcels" accessibilityRole="progressbar">
      {[0, 1, 2].map((i) => (
        <TemplateCardSkeleton key={i} />
      ))}
    </View>
  );
}

export function TemplatesScreen() {
  const [version, setVersion] = useState(0);
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    try {
      const t = await saveTemplate(templateFromDraft(useSendDraftStore.getState()));
      toast.success('Parcel saved', `"${t.name}" is ready to reuse`);
      setVersion((v) => v + 1);
    } catch (e) {
      toast.error('Could not save this parcel', isServiceError(e) ? e.message : 'Try again in a moment.');
    } finally {
      setSaving(false);
    }
  };
  return (
    <ListScreen<Row>
      header={{ title: 'Saved parcels', variant: 'large', back: true }}
      load={loadTemplates}
      deps={[version]}
      keyExtractor={(t) => t.id}
      renderItem={(t) => <TemplateCard t={t} />}
      skeleton={<TemplatesSkeleton />}
      empty={{ icon: LayoutTemplate, title: 'No saved parcels', message: 'Save a parcel you send often and reuse it in one tap.' }}
      footer={<Button label="Save current parcel" variant="outline" leftIcon={LayoutTemplate} loading={saving} onPress={save} />}
    />
  );
}

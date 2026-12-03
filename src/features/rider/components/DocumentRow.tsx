import { BadgeCheck, Car, FileText, IdCard, ShieldCheck, TriangleAlert, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, Card, Icon, ProgressBar, Tag, Text, useTheme, type Tone, IconLabel } from '@/design-system';
import type { RiderDocument } from '@/services';

const ICONS: Record<RiderDocument['kind'], LucideIcon> = { national_id: IdCard, drivers_license: Car, vehicle_registration: FileText, insurance: ShieldCheck };

export const DOCUMENT_STATUS: Record<RiderDocument['status'], { label: string; tone: Tone }> = {
  approved: { label: 'Verified', tone: 'success' },
  in_review: { label: 'In review', tone: 'info' },
  rejected: { label: 'Rejected', tone: 'danger' },
  missing: { label: 'Required', tone: 'neutral' },
  uploading: { label: 'Uploading', tone: 'primary' },
};

export type DocumentRowProps = { doc: RiderDocument & { progress: number }; onUpload: () => void; onCancel: () => void };

export function DocumentRow({ doc, onUpload, onCancel }: DocumentRowProps) {
  const { colors, spacing, radius } = useTheme();
  const status = DOCUMENT_STATUS[doc.status];
  const percent = Math.round(doc.progress * 100);
  return (
    <Card variant="outlined" padding="md" style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon icon={ICONS[doc.kind]} color="primary" />
        </View>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {doc.title}
          </Text>
          <Text variant="footnote" color="textMuted" numberOfLines={2}>
            {doc.description}
          </Text>
        </View>
        <Tag label={status.label} tone={status.tone} icon={doc.status === 'approved' ? BadgeCheck : undefined} />
      </View>
      {doc.status === 'uploading' ? (
        <View style={{ gap: spacing.sm }}>
          <ProgressBar value={doc.progress} accessibilityLabel={`Uploading ${doc.title}`} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="footnote" color="textMuted" tabular>{`${percent}% uploaded`}</Text>
            <Button label="Cancel" variant="ghost" size="sm" fullWidth={false} onPress={onCancel} accessibilityLabel={`Cancel upload of ${doc.title}`} />
          </View>
        </View>
      ) : null}
      {doc.status === 'rejected' && doc.note ? (
        <IconLabel icon={TriangleAlert} iconColor="danger" label={doc.note} variant="subhead" gap="sm" align="start" style={{ padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.dangerSoft }} />
      ) : null}
      {doc.status === 'missing' || doc.status === 'rejected' ? (
        <Button label={doc.status === 'rejected' ? 'Retake and upload' : 'Upload document'} variant={doc.status === 'rejected' ? 'primary' : 'secondary'} size="md" onPress={onUpload} />
      ) : null}
    </Card>
  );
}

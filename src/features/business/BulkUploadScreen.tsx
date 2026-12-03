import { router } from 'expo-router';
import { CircleAlert, CircleCheck, FileSpreadsheet, X } from 'lucide-react-native';
import { View } from 'react-native';

import { SectionHeader } from '@/components';
import { Button, Card, Icon, IconButton, ProgressBar, Screen, Tag, Text, toast, useTheme, IconLabel } from '@/design-system';
import { StaggerItem, useLayoutTransition } from '@/motion';
import Animated from 'react-native-reanimated';

import { summarizeFiles, type BulkFile } from './bulk-upload';
import { HowItWorks } from './components/HowItWorks';
import { CsvTemplateButton } from './components/CsvTemplateButton';
import { DropZone } from './components/DropZone';
import { useBulkUpload } from './use-bulk-upload';

function FileRow({ file, onRemove }: { file: BulkFile; onRemove: () => void }) {
  const { colors, spacing, radius } = useTheme();
  const errors = file.issues.filter((i) => i.severity === 'error').length;
  const done = file.status === 'done';
  const status = file.status === 'uploading' ? `Uploading ${Math.round(file.progress * 100)}%` : file.status === 'validating' ? 'Checking addresses' : `${file.rows} rows`;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
      <View style={{ width: 40, height: 40, borderRadius: radius.sm, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon icon={FileSpreadsheet} size="md" color="primary" />
      </View>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {file.name}
        </Text>
        {done ? (
          <IconLabel icon={errors ? CircleAlert : CircleCheck} iconColor={errors ? 'warning' : 'success'} label={`${status} · ${errors ? `${errors} to fix` : 'all valid'}`} variant="footnote" color="textMuted" />
        ) : (
          <>
            <ProgressBar value={file.status === 'validating' ? 1 : file.progress} height={5} accessibilityLabel={`Uploading ${file.name}`} />
            <Text variant="footnote" color="textMuted">
              {status} · {file.sizeKb} KB
            </Text>
          </>
        )}
      </View>
      <IconButton icon={X} label={`Remove ${file.name}`} size="sm" onPress={onRemove} />
    </View>
  );
}

export function BulkUploadScreen() {
  const { spacing, colors } = useTheme();
  const upload = useBulkUpload();
  const layout = useLayoutTransition();
  const summary = summarizeFiles(upload.files);
  const issues = upload.files.filter((f) => f.status === 'done').flatMap((f) => f.issues.map((i) => ({ ...i, file: f.name, key: `${f.id}-${i.row}-${i.message}` })));

  const submit = () => {
    toast.success('Batch submitted', `${summary.valid} shipments are being assigned`);
    router.replace('/business');
  };

  return (
    <Screen
      header={{ title: 'Bulk upload' }}
      gap="xl"
      footer={
        <>
          <Button label={summary.ready ? `Send ${summary.valid} shipments` : upload.busy ? 'Checking your files' : 'Add a file to continue'} onPress={submit} disabled={!summary.ready} loading={upload.busy} />
          <CsvTemplateButton />
        </>
      }
    >
      <DropZone onPick={upload.add} title={upload.files.length ? 'Add another file' : 'Choose a CSV or Excel file'} hint="Up to 500 rows per file. Tap to add a sample." />
      {upload.files.length ? null : <HowItWorks />}
      {upload.files.length ? (
        <Animated.View layout={layout} style={{ gap: spacing.md }}>
          <SectionHeader title="Files" actionLabel="Clear all" onAction={upload.clear} />
          {upload.files.map((f) => (
            <StaggerItem key={f.id}>
              <FileRow file={f} onRemove={() => upload.remove(f.id)} />
            </StaggerItem>
          ))}
        </Animated.View>
      ) : null}
      {summary.rows > 0 ? (
        <StaggerItem style={{ gap: spacing.md }}>
          <SectionHeader title="Validation" subtitle={`${summary.rows} rows checked`} />
          <Card variant="outlined" padding="lg">
            <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
              <Tag label={`${summary.valid} ready`} tone="success" />
              <Tag label={`${summary.warnings} warnings`} tone={summary.warnings ? 'warning' : 'neutral'} />
              <Tag label={`${summary.errors} errors`} tone={summary.errors ? 'danger' : 'neutral'} />
            </View>
            {issues.length ? (
              <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
                {issues.map((i) => (
                  <View key={i.key} style={{ flexDirection: 'row', gap: spacing.sm }}>
                    <View style={{ width: 4, borderRadius: 2, backgroundColor: i.severity === 'error' ? colors.danger : colors.warning }} />
                    <View style={{ flex: 1 }}>
                      <Text variant="callout" weight="bold">
                        Row {i.row}
                      </Text>
                      <Text variant="footnote" color="textMuted">
                        {i.message}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
            {summary.errors ? (
              <Text variant="footnote" color="textSubtle" style={{ marginTop: spacing.lg }}>
                Rows with errors are skipped. Fix them in your file and upload again.
              </Text>
            ) : null}
          </Card>
        </StaggerItem>
      ) : null}
    </Screen>
  );
}

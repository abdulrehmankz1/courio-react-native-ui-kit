import { router } from 'expo-router';
import { Camera, FolderOpen, Image as ImageIcon } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AsyncScreen } from '@/components';
import { ActionSheet, Button, ButtonSkeleton, ProgressBar, Screen, Skeleton, SkeletonLine, TagSkeleton, Text, toast, useTheme } from '@/design-system';
import { DocumentsKYC } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { getRiderDocuments, useService, type RiderDocument } from '@/services';
import { useRiderStore } from '@/store';

import { DocumentRow } from './components/DocumentRow';
import { TileCardSkeleton } from './components/skeletons';
import { useDocumentUploads } from './hooks/use-document-uploads';
import { summarizeDocuments, withDocumentStatus } from './logic';

const ART = 180;
const header = { title: 'Documents', variant: 'large', subtitle: 'Verification keeps customers safe', back: true } as const;

// Mirrors DocumentsBody: illustration, progress and one outlined card per document.
function DocumentsSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }}>
      <View style={{ alignItems: 'center', gap: spacing.md }}>
        <Skeleton circle={Math.round((ART * 200) / 240)} />
        <View style={{ alignSelf: 'stretch', gap: spacing.sm }}>
          <Skeleton height={8} radius="pill" />
          <SkeletonLine variant="footnote" width="50%" align="center" />
        </View>
      </View>
      <View style={{ gap: spacing.md }}>
        {Array.from({ length: 4 }, (_, i) => (
          <TileCardSkeleton key={i} trailing={<TagSkeleton />} />
        ))}
      </View>
    </View>
  );
}

function DocumentsBody({ initial }: { initial: RiderDocument[] }) {
  const { spacing, illustration } = useTheme();
  const setStatus = useRiderStore((s) => s.setDocumentStatus);
  const [merged] = useState(() => withDocumentStatus(initial, useRiderStore.getState().documents));
  const { docs, start, cancel: stopUpload } = useDocumentUploads(merged, (d) => {
    setStatus(d.kind, 'in_review');
    toast.success(`${d.title} uploaded`, 'We will review it within 24 hours.');
  });
  const cancel = (doc: RiderDocument) => {
    stopUpload(doc.id);
    setStatus(doc.kind, 'missing');
  };
  const [target, setTarget] = useState<string>();
  const summary = summarizeDocuments(docs);
  const todo = summary.actionNeeded + summary.uploading;
  const begin = () => {
    if (target) start(target);
    setTarget(undefined);
  };

  return (
    <Screen
      header={header}
      gap="xl"
      footer={
        todo > 0 ? (
          <Button label={`${todo} ${todo === 1 ? 'document' : 'documents'} to go`} disabled />
        ) : (
          <Button label="Continue to vehicle" onPress={() => router.push('/rider/vehicle')} />
        )
      }
    >
      <StaggerItem index={0} style={{ alignItems: 'center', gap: spacing.md }}>
        <DocumentsKYC width={ART} palette={illustration} />
        <View style={{ alignSelf: 'stretch', gap: spacing.sm }}>
          <ProgressBar value={summary.approved / summary.total} tone="success" accessibilityLabel="Documents verified" />
          <Text variant="footnote" color="textMuted" align="center">
            {`${summary.approved} of ${summary.total} verified · ${summary.inReview} in review`}
          </Text>
        </View>
      </StaggerItem>
      <View style={{ gap: spacing.md }}>
        {docs.map((d, i) => (
          <StaggerItem key={d.id} index={i + 1}>
            <DocumentRow doc={d} onUpload={() => setTarget(d.id)} onCancel={() => cancel(d)} />
          </StaggerItem>
        ))}
      </View>
      <ActionSheet
        visible={!!target}
        onClose={() => setTarget(undefined)}
        title="Add a document"
        message="Use a clear photo with all four corners visible."
        options={[
          { label: 'Take a photo', icon: Camera, onPress: begin },
          { label: 'Choose from library', icon: ImageIcon, onPress: begin },
          { label: 'Browse files', icon: FolderOpen, onPress: begin },
        ]}
      />
    </Screen>
  );
}

export function RiderDocumentsScreen() {
  const state = useService(getRiderDocuments, []);
  return (
    <AsyncScreen state={state} header={header} skeleton={<DocumentsSkeleton />} loadingFooter={<ButtonSkeleton />}>
      {(docs) => <DocumentsBody initial={docs} />}
    </AsyncScreen>
  );
}

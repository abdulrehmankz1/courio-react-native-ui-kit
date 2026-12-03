import * as Clipboard from 'expo-clipboard';
import { Copy, ListOrdered, Share2 } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Share, View } from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';

import { ActionSheet, Card, IconButton, PressableScale, Screen, Text, toast, useTheme } from '@/design-system';

import { SampleNotice } from './components/SampleNotice';
import { privacyPolicy } from './content/privacy';
import { termsOfService } from './content/terms';
import { documentToText, type LegalBlock, type LegalDocument } from './content/types';

function Block({ block }: { block: LegalBlock }) {
  const { spacing } = useTheme();
  if (block.type === 'paragraph') {
    return (
      <Text variant="body" color="textMuted" selectable>
        {block.text}
      </Text>
    );
  }
  return (
    <View style={{ gap: spacing.sm }} accessibilityRole="list">
      {block.items.map((item) => (
        <View key={item} style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Text variant="body" color="primary" importantForAccessibility="no" accessibilityElementsHidden>
            •
          </Text>
          <Text variant="body" color="textMuted" selectable style={{ flex: 1 }}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function LegalDocumentScreen({ doc }: { doc: LegalDocument }) {
  const { spacing, layout, radius } = useTheme();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const offsets = useRef<Record<string, number>>({});
  const [sheet, setSheet] = useState<'contents' | 'share' | null>(null);

  const jump = (id: string) => {
    const y = offsets.current[id];
    if (y !== undefined) scrollRef.current?.scrollTo({ y: Math.max(0, y - spacing.sm), animated: true });
  };

  const share = async () => {
    try {
      await Share.share({ title: doc.title, message: documentToText(doc) });
    } catch {
      toast.error('Couldn’t open the share sheet', 'Try copying the text instead.');
    }
  };

  const copy = async () => {
    const ok = await Clipboard.setStringAsync(documentToText(doc)).catch(() => false);
    if (ok) toast.success(`${doc.title} copied`);
    else toast.error('Couldn’t copy the text');
  };

  return (
    <Screen
      header={{
        title: doc.title,
        back: true,
        right: (
          <View style={{ flexDirection: 'row' }}>
            <IconButton icon={ListOrdered} label="Jump to section" onPress={() => setSheet('contents')} />
            <IconButton icon={Share2} label={`Share or copy the ${doc.title}`} onPress={() => setSheet('share')} />
          </View>
        ),
      }}
      scrollRef={scrollRef}
      gap="xl"
      overlay={
        <>
          <ActionSheet visible={sheet === 'contents'} onClose={() => setSheet(null)} title="Jump to section" options={doc.sections.map((s) => ({ label: s.heading, onPress: () => jump(s.id) }))} />
          <ActionSheet
            visible={sheet === 'share'}
            onClose={() => setSheet(null)}
            title={doc.title}
            options={[
              { label: 'Share', icon: Share2, onPress: () => void share() },
              { label: 'Copy text', icon: Copy, onPress: () => void copy() },
            ]}
          />
        </>
      }
    >
      <View style={{ gap: spacing.md }}>
        <SampleNotice />
        <Text variant="title2" selectable>
          {doc.title}
        </Text>
        <Text variant="footnote" color="textSubtle" selectable>
          Version {doc.version} · Last updated {doc.lastUpdated}
        </Text>
        <Text variant="body" color="textMuted" selectable>
          {doc.summary}
        </Text>
      </View>
      <Card variant="outlined" padding="sm">
        <Text variant="overline" color="textSubtle" uppercase accessibilityRole="header" style={{ paddingHorizontal: spacing.sm, paddingTop: spacing.xs }}>
          Contents
        </Text>
        {doc.sections.map((s) => (
          <PressableScale
            key={s.id}
            accessibilityRole="link"
            accessibilityLabel={`Jump to ${s.heading}`}
            haptic="selection"
            onPress={() => jump(s.id)}
            radius={radius.md}
            contentStyle={{ minHeight: layout.minTouch, justifyContent: 'center', paddingHorizontal: spacing.sm }}
          >
            <Text variant="callout" color="primary">
              {s.heading}
            </Text>
          </PressableScale>
        ))}
      </Card>
      {doc.sections.map((s) => (
        <View
          key={s.id}
          style={{ gap: spacing.sm }}
          onLayout={(e) => {
            offsets.current[s.id] = e.nativeEvent.layout.y;
          }}
        >
          <Text variant="title3" accessibilityRole="header" selectable>
            {s.heading}
          </Text>
          {s.blocks.map((b, i) => (
            <Block key={i} block={b} />
          ))}
        </View>
      ))}
    </Screen>
  );
}

export const PrivacyPolicyScreen = () => <LegalDocumentScreen doc={privacyPolicy} />;
export const TermsOfServiceScreen = () => <LegalDocumentScreen doc={termsOfService} />;

import { useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import { SectionList, View, type ListViewToken, type SectionListData } from 'react-native';

import { Island, IslandIcon, IslandLabel, IslandProgress, IslandText } from '@/components';
import { isAndroid, Screen, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { Bike } from 'lucide-react-native';

import { DemoCard } from './components/DemoCard';
import { ShowcaseBar } from './components/ShowcaseBar';
import { useIslandDemo } from './island-store';
import { showcaseSections } from './sections';
import type { ShowcaseEntry, ShowcaseSection } from './types';

type GallerySection = SectionListData<ShowcaseEntry, ShowcaseSection>;

const viewability = { itemVisiblePercentThreshold: 10 };

export function ShowcaseScreen() {
  const { spacing, layout } = useTheme();
  const list = useRef<ComponentRef<typeof SectionList<ShowcaseEntry, ShowcaseSection>>>(null);
  const [active, setActive] = useState(showcaseSections[0].id);
  const target = useRef(0);
  const islandVisible = useIslandDemo((s) => s.visible);
  const sections = useMemo<GallerySection[]>(() => showcaseSections.map((s) => ({ ...s, key: s.id, data: s.entries })), []);

  const jump = (id: string) => {
    setActive(id);
    target.current = sections.findIndex((s) => s.id === id);
    list.current?.scrollToLocation({ sectionIndex: target.current, itemIndex: 0, viewOffset: 0, animated: true });
  };

  // Sections below the render window have no layout yet: scroll near them, then retry once they mount.
  const onScrollToIndexFailed = ({ index, averageItemLength }: { index: number; averageItemLength: number }) => {
    list.current?.getScrollResponder()?.scrollTo({ y: index * averageItemLength, animated: false });
    requestAnimationFrame(() => list.current?.scrollToLocation({ sectionIndex: target.current, itemIndex: 0, viewOffset: 0, animated: true }));
  };

  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    // The last viewable row decides, so a section header entering from below already switches the chip.
    const last = viewableItems[viewableItems.length - 1]?.section as GallerySection | undefined;
    if (last) setActive(last.id);
  }, []);

  return (
    <Screen
      header={{ title: 'Component gallery', back: true }}
      scroll={false}
      padded={false}
      gap="none"
      overlay={
        <Island
          visible={islandVisible}
          accessibilityLabel="Courier arriving in 8 minutes"
          title="Arriving soon"
          leading={<IslandIcon icon={Bike} />}
          trailing={<IslandLabel>8 min</IslandLabel>}
          expanded={
            <View style={{ gap: spacing.sm }}>
              <IslandText variant="title3">Sam is 1.2 km away</IslandText>
              <IslandText variant="subhead" muted>
                Fifth Avenue to Hudson Yards
              </IslandText>
              <IslandProgress value={0.62} />
            </View>
          }
        />
      }
    >
      <ShowcaseBar sections={showcaseSections} active={active} onJump={jump} />
      <SectionList
        ref={list}
        sections={sections}
        keyExtractor={(entry) => entry.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        initialNumToRender={3}
        maxToRenderPerBatch={1}
        updateCellsBatchingPeriod={80}
        windowSize={5}
        removeClippedSubviews={isAndroid}
        viewabilityConfig={viewability}
        onViewableItemsChanged={onViewableItemsChanged}
        onScrollToIndexFailed={onScrollToIndexFailed}
        contentContainerStyle={{ paddingHorizontal: layout.screenGutter, paddingBottom: spacing.giant }}
        renderSectionHeader={({ section }) => (
          <View style={{ gap: spacing.xxs, paddingTop: section.id === sections[0].id ? spacing.xl : spacing.xxxl, paddingBottom: spacing.lg }}>
            <Text variant="title1" accessibilityRole="header">
              {section.title}
            </Text>
            <Text variant="subhead" color="textMuted">
              {section.subtitle}
            </Text>
          </View>
        )}
        renderItem={({ item, index }) => (
          <StaggerItem index={Math.min(index, 2)} style={{ paddingBottom: spacing.lg }}>
            <DemoCard title={item.title} note={item.note}>
              <item.Demo />
            </DemoCard>
          </StaggerItem>
        )}
      />
    </Screen>
  );
}

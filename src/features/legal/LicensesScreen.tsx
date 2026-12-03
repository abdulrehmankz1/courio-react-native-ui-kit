import { ChevronDown, ExternalLink, Scale, Search } from 'lucide-react-native';
import { memo, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, FlatList, View } from 'react-native';

import { APP_LINKS, DEVELOPER, openExternal } from '@/components';
import { Button, Card, EmptyState, Icon, Input, PressableSurface, SectionLabel, Screen, SkeletonText, Text, layout, useTheme } from '@/design-system';

import type * as LicensesModule from './content/licenses';
import type { LicenseEntry } from './content/types';

type Item = { kind: 'header'; id: string; title: string } | { kind: 'row'; id: string; entry: LicenseEntry; first: boolean; last: boolean };

// The 350 KB licence data is parsed after the first paint so the screen opens at once.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- dynamic import is unavailable in jest and Hermes loads the module synchronously
const loadLicenses = () => require('./content/licenses') as typeof LicensesModule;

const rowKey = (e: LicenseEntry) => `${e.name}@${e.version}`;

function LicenseBody({ entry, data }: { entry: LicenseEntry; data: typeof LicensesModule }) {
  const { spacing } = useTheme();
  const repo = entry.repository;
  const found = data.licenseTextOf(entry);
  const link = repo ?? data.spdxUrl(entry.license);
  return (
    <View style={{ gap: spacing.sm, paddingBottom: spacing.md }}>
      <Text variant="footnote" color="textSubtle" selectable>
        {[`Version ${entry.version}`, entry.license, entry.author ? `by ${entry.author}` : null].filter(Boolean).join(' · ')}
      </Text>
      <Text variant="footnote" color="textMuted" selectable>
        {found ? found.text : `This package does not bundle a licence file. It is published under ${entry.license}; see the licence page for the full text.`}
      </Text>
      {found && !found.bundled ? (
        <Text variant="footnote" color="textSubtle">
          This package does not bundle a licence file, so the standard {entry.license} text is shown. See its repository for the copyright holder.
        </Text>
      ) : null}
      <Button
        label={repo ? 'View repository' : 'View licence'}
        variant="ghost"
        size="sm"
        fullWidth={false}
        rightIcon={ExternalLink}
        onPress={() => openExternal(link, { title: 'Couldn’t open the link', message: link, tone: 'error' })}
      />
    </View>
  );
}

const LicenseRow = memo(function LicenseRow({ item, open, onToggle, data }: { item: Extract<Item, { kind: 'row' }>; open: boolean; onToggle: (key: string) => void; data: typeof LicensesModule }) {
  const { colors, spacing } = useTheme();
  const { entry, first, last, id } = item;
  return (
    <View style={{ borderTopLeftRadius: first ? 20 : 0, borderTopRightRadius: first ? 20 : 0, borderBottomLeftRadius: last ? 20 : 0, borderBottomRightRadius: last ? 20 : 0, overflow: 'hidden', borderTopWidth: first ? 0 : 1, borderColor: colors.line }}>
      <View style={{ backgroundColor: colors.surface, paddingHorizontal: spacing.lg }}>
        <PressableSurface
          onPress={() => onToggle(id)}
          scaleTo={1}
          accessibilityRole="button"
          accessibilityLabel={`${entry.name} ${entry.version}`}
          accessibilityState={{ expanded: open }}
          contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: layout.minTouch, paddingVertical: spacing.sm }}
        >
          <Text variant="bodyStrong" style={{ flex: 1 }}>
            {`${entry.name} ${entry.version}`}
          </Text>
          <View style={open ? { transform: [{ rotate: '180deg' }] } : undefined}>
            <Icon icon={ChevronDown} size="md" color={open ? 'primary' : 'textSubtle'} />
          </View>
        </PressableSurface>
        {open ? <LicenseBody entry={entry} data={data} /> : null}
      </View>
    </View>
  );
});

const SectionHeader = memo(function SectionHeader({ title }: { title: string }) {
  const { spacing } = useTheme();
  return (
    <View style={{ paddingTop: spacing.lg, paddingBottom: spacing.sm }}>
      <SectionLabel>{title}</SectionLabel>
    </View>
  );
});

const toItems = (data: typeof LicensesModule, query: string): Item[] =>
  data.groupLicenses(data.licenses, query).flatMap((g) => [
    { kind: 'header' as const, id: `h:${g.license}`, title: `${g.license} · ${g.items.length}` },
    ...g.items.map((entry, i) => ({ kind: 'row' as const, id: rowKey(entry), entry, first: i === 0, last: i === g.items.length - 1 })),
  ]);

const keyOf = (item: Item) => item.id;

export function LicensesScreen() {
  const { spacing } = useTheme();
  const [data, setData] = useState<typeof LicensesModule | null>(null);
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const [openKey, setOpenKey] = useState<string | null>(null);

  useEffect(() => {
    const id = setTimeout(() => setData(loadLicenses()), 60);
    return () => clearTimeout(id);
  }, []);

  const items = useMemo(() => (data ? toItems(data, deferred) : []), [data, deferred]);
  const count = useMemo(() => items.reduce((n, i) => n + (i.kind === 'row' ? 1 : 0), 0), [items]);
  const toggle = useCallback((key: string) => setOpenKey((current) => (current === key ? null : key)), []);

  useEffect(() => {
    if (data && deferred.trim()) AccessibilityInfo.announceForAccessibility(`${count} ${count === 1 ? 'result' : 'results'}`);
  }, [data, deferred, count]);

  const renderItem = useCallback(
    ({ item }: { item: Item }) => (item.kind === 'header' ? <SectionHeader title={item.title} /> : data ? <LicenseRow item={item} open={openKey === item.id} onToggle={toggle} data={data} /> : null),
    [data, openKey, toggle],
  );

  return (
    <Screen header={{ title: 'Open-source licences', back: true }} scroll={false} padded={false} gap="none">
      <FlatList
        data={items}
        extraData={openKey}
        keyExtractor={keyOf}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        updateCellsBatchingPeriod={50}
        windowSize={5}
        removeClippedSubviews
        contentContainerStyle={{ paddingHorizontal: layout.screenGutter, paddingBottom: spacing.giant }}
        ListHeaderComponent={
          <View style={{ gap: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm }}>
            <Card variant="filled" padding="md">
              {data ? (
                <Text variant="callout" color="textMuted">
                  Courio is released under the {DEVELOPER.license} licence. This list covers the {data.licenses.length} open-source packages, fonts and icon sets in its production dependency tree. Thank you to everyone who maintains them.
                </Text>
              ) : (
                <SkeletonText lines={3} />
              )}
              <Button label="Courio on GitHub" variant="ghost" size="sm" fullWidth={false} rightIcon={ExternalLink} onPress={() => openExternal(APP_LINKS.repo, { title: 'Couldn’t open GitHub', message: APP_LINKS.repo, tone: 'error' })} />
            </Card>
            <Input leftIcon={Search} placeholder="Search packages or licences" value={query} onChangeText={setQuery} autoCorrect={false} autoCapitalize="none" accessibilityLabel="Search licences" returnKeyType="search" />
          </View>
        }
        ListEmptyComponent={data ? <EmptyState compact icon={Scale} title={`Nothing matches “${query}”`} message="Try a package name such as expo or a licence such as MIT." action={{ label: 'Clear search', onPress: () => setQuery('') }} /> : undefined}
      />
    </Screen>
  );
}

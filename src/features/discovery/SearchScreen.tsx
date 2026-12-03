import { router } from 'expo-router';
import { CircleHelp, History, Package, Search, User, X } from 'lucide-react-native';
import { type ReactNode, useEffect, useState } from 'react';
import { View } from 'react-native';

import { ADDRESS_KIND_ICON, AsyncView } from '@/components';
import { Chip, EmptyState, IconButton, IconLabel, Input, ListGroup, ListRow, ListRowSkeleton, PressableScale, Row, Screen, SkeletonLine, Text, useLtrRun, useTheme } from '@/design-system';
import { EmptySearch, serviceIcons } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { formatMoney, getOrders, getServices, ORDER_STATUS_LABEL, searchAll, type SearchResults, useService } from '@/services';

import { SERVICE_CONTENT, serviceHref } from './service-content';

const loadActive = async () => (await getOrders('active')).slice(0, 2);

const SEED_RECENTS = ['CR-48213', 'Dubai', 'Refund', 'Mom'];
const DEBOUNCE_MS = 250;

function Group({ title, index, children }: { title: string; index: number; children: ReactNode }) {
  return (
    <StaggerItem index={index}>
      <ListGroup title={title}>{children}</ListGroup>
    </StaggerItem>
  );
}

const total = (r: SearchResults) => r.orders.length + r.addresses.length + r.contacts.length + r.faqs.length + r.services.length;

function Results({ r }: { r: SearchResults }) {
  const { illustration } = useTheme();
  const ltr = useLtrRun();
  const groups: ReactNode[] = [];
  if (r.orders.length)
    groups.push(
      <Group key="o" title="Deliveries" index={groups.length}>
        {r.orders.map((o) => (
          <ListRow key={o.id} icon={Package} title={`${ltr(o.code)} · ${ORDER_STATUS_LABEL[o.status]}`} subtitle={`${o.package.description} · ${o.drop.city}`} value={formatMoney(o.total)} onPress={() => router.push({ pathname: '/orders/[id]', params: { id: o.id } })} />
        ))}
      </Group>,
    );
  if (r.addresses.length)
    groups.push(
      <Group key="a" title="Places" index={groups.length}>
        {r.addresses.map((a) => (
          <ListRow key={a.id} icon={ADDRESS_KIND_ICON[a.kind]} title={a.label} subtitle={`${a.line1}, ${a.city}`} onPress={() => router.push({ pathname: '/addresses/edit', params: { id: a.id } })} />
        ))}
      </Group>,
    );
  if (r.contacts.length)
    groups.push(
      <Group key="c" title="People" index={groups.length}>
        {r.contacts.map((c) => (
          <ListRow key={c.id} icon={User} title={c.name} subtitle={c.city} onPress={() => router.push('/contacts')} />
        ))}
      </Group>,
    );
  if (r.services.length)
    groups.push(
      <Group key="s" title="Services" index={groups.length}>
        {r.services.map((s) => {
          const Art = serviceIcons[SERVICE_CONTENT[s.type].art];
          return <ListRow key={s.id} left={<Art size={36} palette={illustration} />} title={s.title} subtitle={s.subtitle} onPress={() => router.push(serviceHref(s.type))} />;
        })}
      </Group>,
    );
  if (r.faqs.length)
    groups.push(
      <Group key="f" title="Help articles" index={groups.length}>
        {r.faqs.map((f) => (
          <ListRow key={f.id} icon={CircleHelp} title={f.question} subtitle={f.category} onPress={() => router.push('/help')} />
        ))}
      </Group>,
    );
  return <>{groups}</>;
}

const rowSkeletons = (n: number) => Array.from({ length: n }, (_, i) => <ListRowSkeleton key={i} />);

// Mirrors Results: count line, then titled groups of icon rows.
function ResultsSkeleton() {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xl }} accessibilityLabel="Searching" accessibilityRole="progressbar">
      <SkeletonLine variant="footnote" width="45%" />
      {[3, 2].map((n, g) => (
        <View key={g} style={{ gap: spacing.sm }}>
          <SkeletonLine variant="overline" width={80} />
          <ListGroup>{rowSkeletons(n)}</ListGroup>
        </View>
      ))}
    </View>
  );
}

export function SearchScreen() {
  const { spacing, illustration } = useTheme();
  const ltr = useLtrRun();
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [recents, setRecents] = useState(SEED_RECENTS);
  const results = useService(() => searchAll(debounced), [debounced]);
  const popular = useService(getServices, []);
  const active = useService(loadActive, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [query]);

  const remember = () => {
    const q = query.trim();
    if (q.length > 1) setRecents((r) => [q, ...r.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6));
  };

  return (
    <Screen header={{ title: 'Search', back: true }} gap="xl">
      <Input
        autoFocus
        leftIcon={Search}
        placeholder="Tracking code, place or person"
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={remember}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel="Search Courio"
        right={query ? <IconButton icon={X} label="Clear search" size="sm" onPress={() => setQuery('')} /> : undefined}
      />

      {!debounced ? (
        <>
          {recents.length ? (
            <View style={{ gap: spacing.md }}>
              <Row justify="between">
                <IconLabel icon={History} variant="overline" color="textSubtle" uppercase label="Recent" />
                <PressableScale onPress={() => setRecents([])} haptic="selection" accessibilityLabel="Clear recent searches" hitSlop={12}>
                  <Text variant="callout" weight="bold" color="primary">
                    Clear
                  </Text>
                </PressableScale>
              </Row>
              <Row gap="sm" wrap>
                {recents.map((r, i) => (
                  <StaggerItem key={r} index={i} preset="zoom">
                    <Chip label={r} size="sm" onPress={() => setQuery(r)} />
                  </StaggerItem>
                ))}
              </Row>
            </View>
          ) : null}
          {active.data?.length ? (
            <ListGroup title="Your parcels">
              {active.data.map((o) => (
                <ListRow key={o.id} icon={Package} title={`${ltr(o.code)} · ${ORDER_STATUS_LABEL[o.status]}`} subtitle={`${o.package.description} · to ${o.drop.city}`} onPress={() => router.push({ pathname: '/track/[id]', params: { id: o.id } })} />
              ))}
            </ListGroup>
          ) : null}
          <AsyncView state={popular} skeleton={<ListGroup title="Popular services">{rowSkeletons(4)}</ListGroup>}>
            {(list) => (
              <ListGroup title="Popular services">
                {list.slice(0, 4).map((s) => {
                  const Art = serviceIcons[SERVICE_CONTENT[s.type].art];
                  return <ListRow key={s.id} left={<Art size={36} palette={illustration} />} title={s.title} subtitle={s.subtitle} onPress={() => router.push(serviceHref(s.type))} />;
                })}
              </ListGroup>
            )}
          </AsyncView>
        </>
      ) : (
        <AsyncView state={results} skeleton={<ResultsSkeleton />}>
          {(r) =>
            total(r) ? (
              <View style={{ gap: spacing.xl }}>
                <Text variant="footnote" color="textMuted" accessibilityLiveRegion="polite">
                  {total(r)} {total(r) === 1 ? 'result' : 'results'} for “{debounced}”
                </Text>
                <Results r={r} />
              </View>
            ) : (
              <EmptyState illustration={<EmptySearch width={200} palette={illustration} />} title={`Nothing for “${debounced}”`} message="Try a tracking code like CR-48213, a city or a contact name." />
            )
          }
        </AsyncView>
      )}
    </Screen>
  );
}

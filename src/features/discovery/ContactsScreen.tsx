import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Package, Phone, Search, Star, UserPlus, Users } from 'lucide-react-native';
import { useCallback, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useAnimatedRef } from 'react-native-reanimated';
import type Animated from 'react-native-reanimated';

import { AsyncView, openExternal, telUrl } from '@/components';
import { ActionSheet, Avatar, Divider, goBack, HScroll, IconButton, IconLabel, Input, layout, ListRow, ListRowSkeleton, PressableScale, Screen, Skeleton, SkeletonLine, Text, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { type Contact, formatPhone, getAddress, getContacts, useService } from '@/services';
import { useSendDraftStore } from '@/store';

import { AlphabetIndex } from './components/AlphabetIndex';

const sectionsOf = (list: readonly Contact[]) => {
  const map = new Map<string, Contact[]>();
  list.forEach((c) => {
    const letter = c.name[0].toUpperCase();
    map.set(letter, [...(map.get(letter) ?? []), c]);
  });
  return [...map.entries()].map(([letter, items]) => ({ letter, items }));
};

// Shared by the favourite chips and their skeleton.
export const CONTACT_FAVOURITE = { width: 64, avatar: 'lg', gap: 'xs' } as const;

function useContactsCard() {
  const { colors, radius } = useTheme();
  return { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, overflow: 'hidden' } as const;
}

// Mirrors the loaded layout: favourites strip, then a lettered card of avatar rows.
export function ContactsSkeleton({ rows = 6 }: { rows?: number }) {
  const { spacing } = useTheme();
  const card = useContactsCard();
  return (
    <View style={{ gap: spacing.xl }} accessibilityLabel="Loading contacts" accessibilityRole="progressbar">
      <View style={{ gap: spacing.sm }}>
        <SkeletonLine variant="overline" width={96} />
        <View style={{ flexDirection: 'row', gap: spacing.lg, overflow: 'hidden' }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={{ alignItems: 'center', gap: spacing[CONTACT_FAVOURITE.gap], width: CONTACT_FAVOURITE.width }}>
              <Skeleton circle={layout.avatarSize[CONTACT_FAVOURITE.avatar]} />
              <SkeletonLine variant="footnote" width="70%" align="center" />
            </View>
          ))}
        </View>
      </View>
      <View style={card}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxs }}>
          <SkeletonLine variant="overline" width={12} />
        </View>
        {Array.from({ length: rows }, (_, i) => (
          <View key={i}>
            {i > 0 ? <Divider inset={spacing.lg + layout.avatarSize.md + spacing.md} /> : null}
            <ListRowSkeleton leading={layout.avatarSize.md} />
          </View>
        ))}
      </View>
    </View>
  );
}

export function ContactsScreen() {
  const { spacing, radius } = useTheme();
  const card = useContactsCard();
  const { pick } = useLocalSearchParams<{ pick?: string }>();
  const state = useService(getContacts, []);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const focused = useRef(false);
  const { refetch } = state;
  // Picks up a contact added on the form once this screen is shown again.
  useFocusEffect(
    useCallback(() => {
      if (focused.current) refetch();
      focused.current = true;
    }, [refetch]),
  );
  const outerY = useRef(0);
  const listY = useRef(0);
  const offsets = useRef<Record<string, number>>({});
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<Contact | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (state.data ?? []).filter((c) => !q || c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q));
  }, [query, state.data]);
  const sections = sectionsOf(filtered);
  const favourites = filtered.filter((c) => c.favourite);

  const sendTo = async (c: Contact) => {
    const s = useSendDraftStore.getState();
    s.setRecipient({ name: c.name, phone: c.phone });
    if (pick === 'recipient') {
      goBack();
      return;
    }
    if (c.addressId) s.setDrop(await getAddress(c.addressId));
    router.push('/send');
  };
  const choose = (c: Contact) => (pick === 'recipient' ? sendTo(c) : setChosen(c));
  const jump = (letter: string) => {
    const y = offsets.current[letter];
    if (y !== undefined) scrollRef.current?.scrollTo({ y: outerY.current + listY.current + y - spacing.sm, animated: false });
  };

  const showIndex = sections.length > 3 && !query;

  return (
    <Screen
      header={{ title: pick === 'recipient' ? 'Choose recipient' : 'Address book', variant: 'large', back: true, right: <IconButton icon={UserPlus} label="Add contact" onPress={() => router.push('/contacts/new')} /> }}
      scrollRef={scrollRef}
      overlay={
        <>
          {showIndex ? (
            <View style={{ position: 'absolute', end: 0, top: 0, bottom: 0, justifyContent: 'center' }} pointerEvents="box-none">
              <AlphabetIndex letters={sections.map((s) => s.letter)} onSelect={jump} />
            </View>
          ) : null}
          <ActionSheet
            visible={!!chosen}
            onClose={() => setChosen(null)}
            title={chosen?.name}
            message={chosen ? `${formatPhone(chosen.phone)} · ${chosen.city}` : undefined}
            options={[
              { label: `Send a parcel to ${chosen?.name.split(' ')[0] ?? ''}`, icon: Package, onPress: () => chosen && sendTo(chosen) },
              { label: 'Call', icon: Phone, onPress: () => chosen && openExternal(telUrl(chosen.phone), { title: `Call ${chosen.name}`, message: formatPhone(chosen.phone) }) },
            ]}
          />
        </>
      }
    >
      <Input leftIcon={Search} placeholder="Search by name or city" value={query} onChangeText={setQuery} autoCorrect={false} accessibilityLabel="Search contacts" />
      <AsyncView state={state} skeleton={<ContactsSkeleton />} isEmpty={() => filtered.length === 0} empty={{ icon: Users, title: query ? `No one called “${query}”` : 'No contacts yet', message: 'Contacts you send to are saved here automatically.' }}>
        {() => (
          <View
            style={{ gap: spacing.xl }}
            onLayout={(e) => {
              outerY.current = e.nativeEvent.layout.y;
            }}
          >
            {favourites.length && !query ? (
              <View style={{ gap: spacing.sm }}>
                <IconLabel icon={Star} iconColor="warning" variant="overline" color="textSubtle" uppercase label="Favourites" />
                <HScroll gap="lg" style={showIndex ? { marginEnd: 0 } : undefined} contentContainerStyle={showIndex ? { paddingEnd: spacing.sm } : undefined}>
                  {favourites.map((c, i) => (
                    <StaggerItem key={c.id} index={i} preset="zoom">
                      <PressableScale radius={radius.lg} onPress={() => choose(c)} accessibilityLabel={`${c.name}, ${c.city}`} contentStyle={{ alignItems: 'center', gap: spacing[CONTACT_FAVOURITE.gap], width: CONTACT_FAVOURITE.width }}>
                        <Avatar name={c.name} size={CONTACT_FAVOURITE.avatar} />
                        <Text variant="footnote" weight="semibold" numberOfLines={1}>
                          {c.name.split(' ')[0]}
                        </Text>
                      </PressableScale>
                    </StaggerItem>
                  ))}
                </HScroll>
              </View>
            ) : null}
            <View
              style={card}
              onLayout={(e) => {
                listY.current = e.nativeEvent.layout.y;
              }}
            >
              {sections.map((s, si) => (
                <View
                  key={s.letter}
                  onLayout={(e) => {
                    offsets.current[s.letter] = e.nativeEvent.layout.y;
                  }}
                >
                  <Text variant="overline" color="primary" accessibilityRole="header" style={{ paddingHorizontal: spacing.lg, paddingTop: si === 0 ? spacing.md : spacing.lg, paddingBottom: spacing.xxs }}>
                    {s.letter}
                  </Text>
                  {s.items.map((c, i) => (
                    <View key={c.id}>
                      {i > 0 ? <Divider inset={spacing.lg + layout.avatarSize.md + spacing.md} /> : null}
                      <ListRow left={<Avatar name={c.name} size="md" />} title={c.name} subtitle={`${c.city} · ${formatPhone(c.phone)}`} onPress={() => choose(c)} />
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>
        )}
      </AsyncView>
    </Screen>
  );
}

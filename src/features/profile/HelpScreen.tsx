import { router } from 'expo-router';
import { Mail, MessageCircle, PackageSearch, Search } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { APP_LINKS, AsyncView, mailUrl, openExternal } from '@/components';
import { Button, Card, Icon, IconLabel, Input, PressableScale, Screen, Text, useTheme } from '@/design-system';
import { Support } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { getFaqs, useService } from '@/services';
import { useCurrency } from '@/store';

import { HelpFaq, HelpFaqSkeleton } from './components/HelpFaq';

function QuickAction({ icon, label, onPress }: { icon: typeof Mail; label: string; onPress: () => void }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <PressableScale onPress={onPress} style={{ flex: 1 }} accessibilityLabel={label} contentStyle={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
      <Icon icon={icon} size="lg" color="primary" />
      <Text variant="callout" weight="semibold">
        {label}
      </Text>
    </PressableScale>
  );
}

export function HelpScreen() {
  const { spacing, layout, illustration } = useTheme();
  const currency = useCurrency();
  const faqs = useService(() => getFaqs(currency), [currency]);
  const [query, setQuery] = useState('');

  return (
    <Screen header={{ title: 'Help center', variant: 'large', back: true }} gap="xl">
      <StaggerItem index={0}>
        <Input value={query} onChangeText={setQuery} placeholder="Search for answers" leftIcon={Search} autoCorrect={false} returnKeyType="search" accessibilityLabel="Search help articles" />
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.md }}>
        <Card variant="primary" radius="xl" padding="lg" onPress={() => router.push('/help/support-chat')} accessibilityLabel="Live chat with support, usually replies in 2 minutes">
          <IconLabel
            icon={MessageCircle}
            iconColor="onPrimary"
            iconSize={layout.iconSize.lg}
            variant="headline"
            gap="md"
            fill
            label={
              <View>
                <Text variant="headline" color="onPrimary">
                  Live chat
                </Text>
                <Text variant="subhead" color="onPrimary">
                  Usually replies in 2 minutes
                </Text>
              </View>
            }
          />
        </Card>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <QuickAction icon={PackageSearch} label="Track parcel" onPress={() => router.push('/track/guest')} />
          <QuickAction icon={Mail} label="Email us" onPress={() => openExternal(mailUrl(APP_LINKS.supportEmail, 'Courio support'), { title: 'Email support', message: APP_LINKS.supportEmail })} />
        </View>
      </StaggerItem>
      <StaggerItem index={2}>
        <AsyncView state={faqs} skeleton={<HelpFaqSkeleton />}>
          {(data) => <HelpFaq faqs={data} query={query} />}
        </AsyncView>
      </StaggerItem>
      <StaggerItem index={3}>
        <Card variant="peach" radius="xl" padding="xl" style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flex: 1, gap: spacing.sm }}>
            <Text variant="title3">Still stuck?</Text>
            <Text variant="subhead" color="textMuted">
              Our team replies in about 2 minutes, any time of day.
            </Text>
            <Button label="Chat with support" size="sm" fullWidth={false} onPress={() => router.push('/help/support-chat')} />
          </View>
          <Support palette={illustration} width={110} />
        </Card>
      </StaggerItem>
    </Screen>
  );
}

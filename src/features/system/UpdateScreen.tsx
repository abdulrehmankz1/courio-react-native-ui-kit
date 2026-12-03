import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, Card, Divider, platformSelect, Tag, Text, useTheme, IconLabel } from '@/design-system';
import { openExternal, storeUrl } from '@/components';
import { releases } from '@/features/profile/data';
import { UpdateRequired } from '@/illustrations';

import { SystemStateLayout } from './components/SystemStateLayout';

// Simulated force update: this build plays the role of the required version.
const INSTALLED = '0.9.2';
const changes = releases[0].changes.slice(0, 3).map((c) => c.text.replace(/\.$/, ''));
const store = platformSelect({ ios: 'the App Store', android: 'Google Play', web: 'the App Store' });

export function UpdateScreen() {
  const { illustration, spacing } = useTheme();
  const latest = Constants.expoConfig?.version ?? '1.0.0';
  return (
    <SystemStateLayout
      dismissible={false}
      art={<UpdateRequired width={220} palette={illustration} />}
      eyebrow="Update required"
      title="A newer Courio is ready"
      message="This version is no longer supported. Update to keep tracking deliveries and paying securely."
      footer={
        <>
          <Button label={`Update on ${store}`} onPress={() => openExternal(storeUrl(), { title: `Open ${store}`, message: 'Search for Courio to update.' })} />
          <Button label="See what’s new" variant="ghost" onPress={() => router.push('/whats-new')} />
        </>
      }
    >
      <Card variant="outlined" padding="lg">
        <View style={{ gap: spacing.sm }}>
          <Tag label="Required update" tone="warning" />
          <Text variant="title3" tabular accessibilityLabel={`Installed ${INSTALLED}, latest ${latest}`}>
            <Text variant="title3" tabular color="textMuted">
              {INSTALLED}
            </Text>
            {'  →  '}
            {latest}
          </Text>
        </View>
        <Divider spacing="lg" />
        <View style={{ gap: spacing.sm }}>
          {changes.map((c) => (
            <IconLabel key={c} icon={Check} iconColor="success" label={c} variant="callout" fill />
          ))}
        </View>
      </Card>
    </SystemStateLayout>
  );
}

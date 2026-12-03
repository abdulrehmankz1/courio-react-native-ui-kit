import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Code, ExternalLink, FileText, Gift, GitBranch, Hash, KeyRound, MessageSquareHeart, Scale, ShieldCheck, Star, User, UserCog } from 'lucide-react-native';
import { Platform, View } from 'react-native';

import { APP_LINKS, DEVELOPER, openExternal, SettingsGroup, SettingsRow } from '@/components';
import { Button, Card, IconLabel, Screen, Text, useTheme } from '@/design-system';
import { LogoLockup } from '@/illustrations';
import { StaggerItem } from '@/motion';

const open = (url: string, title: string) => openExternal(url, { title: `Couldn’t open ${title}`, message: url, tone: 'error' });

function buildNumber() {
  const config = Constants.expoConfig;
  const build = Platform.OS === 'ios' ? config?.ios?.buildNumber : config?.android?.versionCode?.toString();
  return build ?? '1';
}

export function AboutScreen() {
  const { spacing, illustration } = useTheme();
  const name = Constants.expoConfig?.name ?? 'Courio';
  const version = Constants.expoConfig?.version ?? '1.0.0';
  const build = buildNumber();

  return (
    <Screen header={{ title: 'About', back: true }} gap="xl">
      <StaggerItem index={0} style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg }}>
        <LogoLockup palette={illustration} width={190} />
        <Text variant="callout" color="textMuted" accessibilityLabel={`${name} version ${version}, build ${build}`}>
          {name} {version} ({build})
        </Text>
        <Text variant="body" color="textMuted" align="center">
          Parcels across town or across borders, tracked from door to door.
        </Text>
      </StaggerItem>
      <StaggerItem index={1}>
        <Card padding="lg">
          <View style={{ gap: spacing.sm }}>
            <IconLabel icon={Code} label="Open source" variant="headline" />
            <Text variant="body" color="textMuted">
              Courio is a free React Native UI kit released under the {DEVELOPER.license} licence. Use it, fork it and ship it.
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Button label="Star on GitHub" leftIcon={Star} size="sm" fullWidth={false} onPress={() => open(APP_LINKS.repo, 'GitHub')} />
              <Button label="View source" variant="secondary" rightIcon={ExternalLink} size="sm" fullWidth={false} onPress={() => open(APP_LINKS.repo, 'GitHub')} />
            </View>
          </View>
        </Card>
      </StaggerItem>
      <StaggerItem index={2}>
        <SettingsGroup title="Legal">
          <SettingsRow type="link" icon={FileText} title="Terms of Service" onPress={() => router.push('/legal/terms')} />
          <SettingsRow type="link" icon={ShieldCheck} title="Privacy Policy" onPress={() => router.push('/legal/privacy')} />
          <SettingsRow type="link" icon={Scale} title="Open-source licences" onPress={() => router.push('/legal/licenses')} />
          <SettingsRow type="link" icon={KeyRound} title="Permissions and cookies" onPress={() => router.push('/legal/permissions')} />
          <SettingsRow type="link" icon={UserCog} title="Data and account" onPress={() => router.push('/legal/data')} />
        </SettingsGroup>
      </StaggerItem>
      <StaggerItem index={3}>
        <SettingsGroup title="Developer">
          <SettingsRow type="value" icon={User} title="Made by" value={DEVELOPER.name} />
          <SettingsRow type="link" icon={GitBranch} title="GitHub" value={DEVELOPER.github} onPress={() => open(DEVELOPER.githubUrl, 'GitHub')} />
        </SettingsGroup>
      </StaggerItem>
      <StaggerItem index={4}>
        <SettingsGroup title="Courio">
          <SettingsRow type="link" icon={Star} title="Rate the kit" subtitle="A GitHub star helps others find it" onPress={() => open(APP_LINKS.repo, 'GitHub')} />
          <SettingsRow type="link" icon={Gift} title="What’s new" onPress={() => router.push('/whats-new')} />
          <SettingsRow type="link" icon={MessageSquareHeart} title="Send feedback" onPress={() => router.push('/feedback')} />
          <SettingsRow type="value" icon={Hash} title="Version" value={`${version} (${build})`} />
          <SettingsRow type="value" icon={Scale} title="Licence" value={DEVELOPER.license} />
        </SettingsGroup>
      </StaggerItem>
      <Text variant="footnote" color="textSubtle" align="center">
        {DEVELOPER.copyright}
      </Text>
    </Screen>
  );
}

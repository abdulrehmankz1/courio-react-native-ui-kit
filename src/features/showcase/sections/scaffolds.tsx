import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { Button, useTheme } from '@/design-system';

import { CodeBlock } from '../components/DemoCard';
import { useIslandDemo } from '../island-store';
import type { ShowcaseSection } from '../types';

function Scaffold({ code, label, href }: { code: string; label: string; href: Href }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <CodeBlock>{code}</CodeBlock>
      <Button label={label} size="sm" fullWidth={false} variant="outline" onPress={() => router.push(href)} />
    </View>
  );
}

const scaffold = (code: string, label: string, href: Href) =>
  function ScaffoldDemo() {
    return <Scaffold code={code} label={label} href={href} />;
  };

function IslandDemo() {
  const { spacing } = useTheme();
  const visible = useIslandDemo((s) => s.visible);
  const toggle = useIslandDemo((s) => s.toggle);
  return (
    <View style={{ gap: spacing.md }}>
      <CodeBlock>{'<Island title="Arriving soon" leading={<IslandIcon />} trailing={<IslandLabel>8 min</IslandLabel>} expanded={…} />'}</CodeBlock>
      <Button label={visible ? 'Hide Island' : 'Show Island'} size="sm" fullWidth={false} onPress={toggle} />
    </View>
  );
}

export const scaffolds: ShowcaseSection = {
  id: 'scaffolds',
  title: 'Scaffolds',
  subtitle: 'Screen-level building blocks, with a real screen for each.',
  entries: [
    { id: 'screen', title: 'Screen and Header', note: 'Large title collapse on iOS, medium bar on Android.', Demo: scaffold('<Screen header={{ title: "Orders", variant: "large" }} footer={…}>', 'Open Settings', '/settings') },
    { id: 'form', title: 'FormScreen', Demo: scaffold('<FormScreen header submitLabel onSubmit>{fields}</FormScreen>', 'Open Edit profile', '/profile/edit') },
    { id: 'list', title: 'ListScreen and AsyncView', note: 'Skeleton, error with retry, empty state, pull to refresh.', Demo: scaffold('<ListScreen load={getOrders} renderItem keyExtractor />', 'Open Saved addresses', '/addresses') },
    { id: 'auth', title: 'AuthLayout', Demo: scaffold('<AuthLayout title art={<CourierHero />}>{form}</AuthLayout>', 'Open Login', '/login') },
    { id: 'tabs', title: 'TabBar', note: 'Translucent blur on iOS, Material pill on Android.', Demo: scaffold('<Tabs tabBar={(p) => <TabBar {...p} />} />', 'Go to Home', '/home') },
  ],
};

export const island: ShowcaseSection = {
  id: 'island',
  title: 'Island',
  subtitle: 'Dynamic Island on iOS, heads-up pill on Android.',
  entries: [{ id: 'island', title: 'Island, IslandIcon, IslandLabel, IslandText, IslandProgress', note: 'Tap the pill to expand it.', Demo: IslandDemo }],
};

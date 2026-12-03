import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components';
import { useTheme } from '@/design-system';
import { useT } from '@/i18n';

export default function TabsLayout() {
  const { colors } = useTheme();
  const t = useT();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.canvas }, animation: 'shift' }}
    >
      <Tabs.Screen name="home" options={{ title: t('tab.home') }} />
      <Tabs.Screen name="orders" options={{ title: t('tab.orders') }} />
      <Tabs.Screen name="wallet" options={{ title: t('tab.wallet') }} />
      <Tabs.Screen name="profile" options={{ title: t('tab.profile') }} />
    </Tabs>
  );
}

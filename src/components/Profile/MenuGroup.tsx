import type { LucideIcon } from 'lucide-react-native';
import { router, type Href } from 'expo-router';

import { toast } from '@/design-system';

import { SettingsGroup, SettingsRow } from '../settings';

export type MenuItem = { id: string; title: string; subtitle?: string; icon?: LucideIcon; value?: string; destructive?: boolean; href?: Href; onPress?: () => void };

export type MenuGroupProps = { title?: string; footer?: string; items: readonly MenuItem[] };

export function runMenuItem(item: MenuItem) {
  if (item.onPress) item.onPress();
  else if (item.href) router.push(item.href);
  else toast.comingSoon(item.title);
}

export function MenuGroup({ title, footer, items }: MenuGroupProps) {
  return (
    <SettingsGroup title={title} footer={footer}>
      {items.map((item) => (
        <SettingsRow key={item.id} type="link" title={item.title} subtitle={item.subtitle} icon={item.icon} value={item.value} destructive={item.destructive} onPress={() => runMenuItem(item)} />
      ))}
    </SettingsGroup>
  );
}

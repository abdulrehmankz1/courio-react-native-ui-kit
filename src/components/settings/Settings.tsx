import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';

import { sound } from '@/audio';
import { ListGroup, ListRow, Switch } from '@/design-system';

export function SettingsGroup({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  return (
    <ListGroup title={title} footer={footer}>
      {children}
    </ListGroup>
  );
}

type Base = { title: string; subtitle?: string; icon?: LucideIcon; destructive?: boolean };

export type SettingsRowProps =
  | (Base & { type: 'toggle'; value: boolean; onValueChange: (v: boolean) => void })
  | (Base & { type: 'link'; onPress: () => void; value?: string })
  | (Base & { type: 'value'; value: string; onPress?: () => void });

export function SettingsRow(props: SettingsRowProps) {
  const { title, subtitle, icon, destructive } = props;
  if (props.type === 'toggle') {
    return (
      <ListRow
        title={title}
        subtitle={subtitle}
        icon={icon}
        chevron={false}
        onPress={() => {
          sound.play('toggle', { tap: true });
          props.onValueChange(!props.value);
        }}
        right={<Switch value={props.value} onValueChange={props.onValueChange} label={title} />}
      />
    );
  }
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      icon={icon}
      destructive={destructive}
      value={props.value}
      onPress={props.onPress}
      chevron={props.type === 'link' || !!props.onPress}
    />
  );
}

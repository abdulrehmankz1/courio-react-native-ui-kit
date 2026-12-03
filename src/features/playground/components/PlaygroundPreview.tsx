import { Bell, House, Package, Search, UserRound, Wallet, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { OrderCard } from '@/components';
import { Button, Card, Chip, Icon, Input, ListGroup, ListRow, PressableScale, ProgressBar, Switch, Tag, Text, ThemePreview, toast, useTheme, type ButtonVariant, type Theme } from '@/design-system';
import { orders } from '@/services/fixtures';

const VARIANTS: readonly ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
const TABS: readonly { id: string; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'profile', label: 'Profile', icon: UserRound },
];
const CHIPS = ['Bike', 'Car', 'Van'] as const;

function TabBarSample() {
  const { colors, spacing, radius } = useTheme();
  const [tab, setTab] = useState(TABS[0].id);
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, paddingVertical: spacing.xs }}>
      {TABS.map((t) => {
        const focused = t.id === tab;
        return (
          <PressableScale key={t.id} onPress={() => setTab(t.id)} haptic="selection" scaleTo={0.94} radius={radius.md} style={{ flex: 1 }} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={t.label} contentStyle={{ alignItems: 'center', gap: spacing.xxs, paddingVertical: spacing.xs }}>
            <Icon icon={t.icon} size="md" color={focused ? 'primary' : 'textSubtle'} strokeWidth={focused ? 2.4 : 2} />
            <Text variant="caption" weight={focused ? 'bold' : 'semibold'} color={focused ? 'primary' : 'textSubtle'} numberOfLines={1}>
              {t.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

function Samples() {
  const { colors, spacing, radius } = useTheme();
  const [query, setQuery] = useState('');
  const [chip, setChip] = useState<string>(CHIPS[0]);
  const [alerts, setAlerts] = useState(true);
  return (
    <View style={{ gap: spacing.lg, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: colors.canvas, borderWidth: 1, borderColor: colors.line }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {VARIANTS.map((v) => (
          <Button key={v} label={v.charAt(0).toUpperCase() + v.slice(1)} variant={v} size="sm" fullWidth={false} onPress={() => toast.show({ title: `${v} button` })} />
        ))}
      </View>
      <Input label="Track a parcel" leftIcon={Search} placeholder="Tracking number" value={query} onChangeText={setQuery} />
      <View accessibilityRole="radiogroup" accessibilityLabel="Vehicle" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {CHIPS.map((c) => (
          <Chip key={c} label={c} selected={c === chip} onPress={() => setChip(c)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <Tag label="Express" />
        <Tag label="Delivered" tone="success" />
        <Tag label="Delayed" tone="warning" />
        <Tag label="Solid" variant="solid" />
      </View>
      <ListGroup>
        <ListRow title="Delivery alerts" icon={Bell} chevron={false} right={<Switch value={alerts} onValueChange={setAlerts} label="Delivery alerts" />} />
        <ListRow title="Payment methods" subtitle="Visa 4821" icon={Wallet} onPress={() => toast.info('Payment methods')} />
      </ListGroup>
      <Card variant="peach">
        <View style={{ gap: spacing.sm }}>
          <Text variant="headline">Parcel on the way</Text>
          <Text variant="subhead" color="textMuted">
            62% of the route covered
          </Text>
          <ProgressBar value={0.62} accessibilityLabel="Delivery progress" />
        </View>
      </Card>
      <OrderCard order={orders[0]} variant="active" onPress={() => toast.info(`Order ${orders[0].code}`)} />
      <Button label="Show a toast" variant="secondary" size="sm" fullWidth={false} onPress={() => toast.success('Address saved', 'Toasts keep the app theme.')} />
      <TabBarSample />
    </View>
  );
}

// Real kit components rendered with a draft theme, isolated from the app theme.
export function PlaygroundPreview({ theme }: { theme: Theme }) {
  return (
    <ThemePreview theme={theme}>
      <Samples />
    </ThemePreview>
  );
}

import { Briefcase, Check, Home, MapPin, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';

import { Icon, ListRow } from '@/design-system';
import type { Address, AddressKind } from '@/services';

export const ADDRESS_KIND_ICON: Record<AddressKind, LucideIcon> = { home: Home, work: Briefcase, other: MapPin };

export type AddressRowProps = {
  address: Address;
  onPress?: () => void;
  selected?: boolean;
  right?: ReactNode;
  showDefault?: boolean;
};

export function AddressRow({ address, onPress, selected, right, showDefault }: AddressRowProps) {
  return (
    <ListRow
      title={address.label}
      subtitle={`${showDefault && address.isDefault ? 'Default pickup · ' : ''}${address.line1} · ${address.city}`}
      icon={ADDRESS_KIND_ICON[address.kind]}
      onPress={onPress}
      selected={onPress && selected !== undefined ? selected : undefined}
      right={right ?? (selected ? <Icon icon={Check} size="md" color="primary" /> : undefined)}
    />
  );
}

import type { ReactNode } from 'react';
import { View } from 'react-native';

import { VisuallyHidden } from '@/accessibility';
import { Screen, useTheme, type EmptyStateProps, type HeaderProps } from '@/design-system';
import { StaggerItem } from '@/motion';
import { useService } from '@/services';

import { AsyncView } from './AsyncView';

export type ListScreenProps<T> = {
  header: HeaderProps;
  load: () => Promise<T[]>;
  deps?: readonly unknown[];
  renderItem: (item: T, index: number) => ReactNode;
  keyExtractor: (item: T) => string;
  empty?: EmptyStateProps;
  top?: ReactNode;
  footer?: ReactNode;
  grouped?: boolean;
  skeleton?: ReactNode;
  // Spoken before the list so screen-reader users know its size, e.g. (n) => `${n} orders`.
  countLabel?: (count: number) => string;
};

const defaultCount = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`;

export function ListScreen<T>({ header, load, deps = [], renderItem, keyExtractor, empty, top, footer, grouped, skeleton, countLabel = defaultCount }: ListScreenProps<T>) {
  const { colors, radius, spacing } = useTheme();
  const state = useService(load, deps);
  return (
    <Screen header={header} refreshing={state.loading && state.data !== undefined} onRefresh={state.refetch} footer={footer}>
      {top}
      <AsyncView state={state} isEmpty={(d) => d.length === 0} empty={empty} skeleton={skeleton}>
        {(items) => (
          <View style={grouped ? { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' } : { gap: spacing.md }}>
            <VisuallyHidden>{countLabel(items.length)}</VisuallyHidden>
            {items.map((item, i) => (
              <StaggerItem key={keyExtractor(item)} index={i}>
                {renderItem(item, i)}
              </StaggerItem>
            ))}
          </View>
        )}
      </AsyncView>
    </Screen>
  );
}

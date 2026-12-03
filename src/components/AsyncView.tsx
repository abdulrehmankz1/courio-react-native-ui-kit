import { CloudOff, Inbox, SearchX } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { EmptyState, goBack, SkeletonRow, useTheme, type EmptyStateProps } from '@/design-system';
import { ServiceError, type ServiceState } from '@/services';

export type AsyncViewProps<T> = {
  state: Pick<ServiceState<T>, 'data' | 'loading' | 'error' | 'refetch'>;
  children: (data: T) => ReactNode;
  skeleton?: ReactNode;
  skeletonCount?: number;
  isEmpty?: (data: T) => boolean;
  empty?: EmptyStateProps;
  // Shown when the record doesn't exist (a stale or mistyped link), instead of a retry that can never succeed.
  notFound?: Partial<EmptyStateProps>;
};

export function AsyncView<T>({ state, children, skeleton, skeletonCount = 4, isEmpty, empty, notFound }: AsyncViewProps<T>) {
  const { spacing } = useTheme();
  if (state.loading && state.data === undefined) {
    // A custom skeleton renders exactly where the content will, so it inherits the same parent gaps.
    if (skeleton) return <>{skeleton}</>;
    return <View style={{ gap: spacing.sm }}>{Array.from({ length: skeletonCount }, (_, i) => <SkeletonRow key={i} />)}</View>;
  }
  if (state.error instanceof ServiceError && state.error.code === 'not_found' && state.data === undefined) {
    return <EmptyState compact icon={SearchX} title="We can’t find that" message="It may have been removed, or the link is out of date." action={{ label: 'Go back', onPress: goBack }} {...notFound} />;
  }
  if (state.error && state.data === undefined) {
    return (
      <EmptyState
        compact
        icon={CloudOff}
        title="We couldn't load this"
        message="Check your connection and try again."
        action={{ label: 'Try again', onPress: state.refetch }}
      />
    );
  }
  if (state.data === undefined) return null;
  if (isEmpty?.(state.data)) return <EmptyState compact icon={Inbox} title="Nothing here yet" {...empty} />;
  return <>{children(state.data)}</>;
}

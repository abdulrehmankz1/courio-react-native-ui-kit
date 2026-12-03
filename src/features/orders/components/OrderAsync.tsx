import { router } from 'expo-router';
import type { ReactNode } from 'react';

import { AsyncView } from '@/components';
import { EmptyState, useTheme } from '@/design-system';
import { NotFound404 } from '@/illustrations';
import { isServiceError, type ServiceState } from '@/services';

import { DetailSkeleton } from './DetailSkeleton';

type OrderAsyncProps<T> = { state: ServiceState<T>; children: (data: T) => ReactNode; skeleton?: ReactNode };

export function OrderAsync<T>({ state, children, skeleton }: OrderAsyncProps<T>) {
  const { illustration } = useTheme();
  if (isServiceError(state.error) && state.error.code === 'not_found' && state.data === undefined) {
    return (
      <EmptyState
        illustration={<NotFound404 width={200} palette={illustration} />}
        title="We can't find this order"
        message="It may have been removed, or the link is out of date."
        action={{ label: 'Back to orders', onPress: () => router.replace('/orders') }}
      />
    );
  }
  return (
    <AsyncView state={state} skeleton={skeleton ?? <DetailSkeleton />}>
      {children}
    </AsyncView>
  );
}

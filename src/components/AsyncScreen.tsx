import type { ReactNode } from 'react';

import { AsyncView } from './AsyncView';
import { Screen, type HeaderProps, type SpacingToken } from '@/design-system';
import type { ServiceState } from '@/services';

export type AsyncScreenProps<T> = {
  state: Pick<ServiceState<T>, 'data' | 'loading' | 'error' | 'refetch'>;
  header: HeaderProps;
  skeleton?: ReactNode;
  statusBar?: 'light' | 'dark' | 'auto';
  // Match the loaded Screen so nothing jumps when data arrives, e.g. a ButtonSkeleton footer.
  gap?: SpacingToken;
  loadingFooter?: ReactNode;
  children: (data: T) => ReactNode;
};

export function AsyncScreen<T>({ state, header, skeleton, statusBar, gap, loadingFooter, children }: AsyncScreenProps<T>) {
  if (state.data !== undefined) return <>{children(state.data)}</>;
  return (
    <Screen header={header} statusBar={statusBar} gap={gap} footer={loadingFooter}>
      <AsyncView state={state} skeleton={skeleton}>
        {() => null}
      </AsyncView>
    </Screen>
  );
}

import { useCallback, useEffect, useState } from 'react';

export type ServiceState<T> = {
  data: T | undefined;
  loading: boolean;
  error: Error | undefined;
  refetch: () => void;
  setData: (updater: T | ((prev: T | undefined) => T)) => void;
};

type Request = { deps: readonly unknown[]; nonce: number };

type Internal<T> = { data: T | undefined; loading: boolean; error: Error | undefined; request: Request };

const sameDeps = (a: readonly unknown[], b: readonly unknown[]) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

const toError = (error: unknown) => (error instanceof Error ? error : new Error(String(error)));

export function useService<T>(loader: () => Promise<T>, deps: readonly unknown[] = []): ServiceState<T> {
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState<Internal<T>>(() => ({ data: undefined, loading: true, error: undefined, request: { deps, nonce } }));

  let current = state;
  if (state.request.nonce !== nonce || !sameDeps(state.request.deps, deps)) {
    current = { ...state, loading: true, error: undefined, request: { deps, nonce } };
    setState(current);
  }

  useEffect(() => {
    let active = true;
    new Promise<T>((resolve) => resolve(loader())).then(
      (data) => {
        if (active) setState((s) => ({ ...s, data, loading: false, error: undefined }));
      },
      (error: unknown) => {
        if (active) setState((s) => ({ ...s, loading: false, error: toError(error) }));
      },
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- callers pass the loader's inputs as deps
  }, [nonce, ...deps]);

  const refetch = useCallback(() => setNonce((n) => n + 1), []);

  const setData = useCallback((updater: T | ((prev: T | undefined) => T)) => {
    setState((s) => ({
      ...s,
      data: typeof updater === 'function' ? (updater as (prev: T | undefined) => T)(s.data) : updater,
    }));
  }, []);

  return { data: current.data, loading: current.loading, error: current.error, refetch, setData };
}

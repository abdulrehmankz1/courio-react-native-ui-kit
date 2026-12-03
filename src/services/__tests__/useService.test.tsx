import { act, renderHook } from '@testing-library/react-native';

import { useService } from '@/services';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('useService', () => {
  it('starts loading, then exposes data', async () => {
    const d = deferred<string>();
    const { result } = await renderHook(() => useService(() => d.promise, []));
    expect(result.current).toMatchObject({ loading: true, data: undefined, error: undefined });
    await act(async () => d.resolve('ready'));
    expect(result.current).toMatchObject({ loading: false, data: 'ready', error: undefined });
  });

  it('normalises rejections and synchronous throws into Error', async () => {
    const { result } = await renderHook(() => useService<string>(() => Promise.reject('boom'), []));
    await act(async () => undefined);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('boom');

    const sync = await renderHook(() =>
      useService<string>(() => {
        throw new Error('sync');
      }, []),
    );
    await act(async () => undefined);
    expect(sync.result.current.error?.message).toBe('sync');
  });

  it('reloads when deps change, keeps previous data while loading and ignores stale responses', async () => {
    const calls: Record<string, ReturnType<typeof deferred<string>>> = {};
    const loader = (id: string) => () => (calls[id] = deferred<string>()).promise;
    const { result, rerender } = await renderHook(({ id }: { id: string }) => useService(loader(id), [id]), { initialProps: { id: 'a' } });
    await act(async () => calls.a.resolve('A'));
    expect(result.current.data).toBe('A');

    await rerender({ id: 'b' });
    expect(result.current).toMatchObject({ loading: true, data: 'A' });
    await rerender({ id: 'c' });
    await act(async () => calls.b.resolve('B'));
    expect(result.current).toMatchObject({ loading: true, data: 'A' });
    await act(async () => calls.c.resolve('C'));
    expect(result.current).toMatchObject({ loading: false, data: 'C' });
  });

  it('refetches on demand and clears a previous error', async () => {
    let attempt = 0;
    const { result } = await renderHook(() => useService(() => (++attempt === 1 ? Promise.reject(new Error('offline')) : Promise.resolve(attempt)), []));
    await act(async () => undefined);
    expect(result.current.error?.message).toBe('offline');
    await act(async () => result.current.refetch());
    expect(result.current).toMatchObject({ loading: false, error: undefined, data: 2 });
  });

  it('applies optimistic updates through setData', async () => {
    const { result } = await renderHook(() => useService(() => Promise.resolve([1, 2]), []));
    await act(async () => undefined);
    await act(async () => result.current.setData((prev) => [...(prev ?? []), 3]));
    expect(result.current.data).toEqual([1, 2, 3]);
    await act(async () => result.current.setData([9]));
    expect(result.current.data).toEqual([9]);
  });

  it('does not update after unmount', async () => {
    const d = deferred<string>();
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const { unmount } = await renderHook(() => useService(() => d.promise, []));
    await unmount();
    await act(async () => d.resolve('late'));
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});

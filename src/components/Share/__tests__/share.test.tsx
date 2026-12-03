import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import { Platform, StyleSheet } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { buildTheme, themePresets, toast } from '@/design-system';
import { act, renderHook, renderWithProviders, resetAppState, screen } from '@/test-utils';

import { ShareCapture, ShareCard } from '../ShareCard';
import { shareViewAsImage } from '../share-image';
import type { ShareTarget } from '../share-target';
import { useShareAsImage } from '../use-share-as-image';

const view = {} as ShareTarget;
const options = { title: 'Share receipt', text: 'Courio receipt CR-48213', fileName: 'courio-receipt.png' };
const capture = jest.mocked(captureRef);
const available = jest.mocked(Sharing.isAvailableAsync);
const shareAsync = jest.mocked(Sharing.shareAsync);
const setString = jest.mocked(Clipboard.setStringAsync);

const setOS = (os: typeof Platform.OS) => Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os });
const nativeOS = Platform.OS;

afterEach(() => {
  setOS(nativeOS);
  jest.clearAllMocks();
  resetAppState();
});

describe('shareViewAsImage', () => {
  test('captures a PNG tmpfile and opens the native share sheet', async () => {
    await expect(shareViewAsImage(view, options)).resolves.toBe('shared');
    expect(capture).toHaveBeenCalledWith(view, expect.objectContaining({ format: 'png', quality: 1, result: 'tmpfile' }));
    expect(shareAsync).toHaveBeenCalledWith('file:///tmp/courio-share.png', { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Share receipt' });
  });

  test('copies the text when the share sheet is unavailable', async () => {
    available.mockResolvedValueOnce(false);
    await expect(shareViewAsImage(view, options)).resolves.toBe('copied');
    expect(shareAsync).not.toHaveBeenCalled();
    expect(setString).toHaveBeenCalledWith(options.text);
  });

  test('copies the text when capture fails or there is no view', async () => {
    capture.mockRejectedValueOnce(new Error('not linked'));
    await expect(shareViewAsImage(view, options)).resolves.toBe('copied');
    await expect(shareViewAsImage(null, options)).resolves.toBe('copied');
    expect(capture).toHaveBeenCalledTimes(1);
  });

  test('reports failure when even the clipboard is unavailable', async () => {
    available.mockResolvedValueOnce(false);
    setString.mockRejectedValueOnce(new Error('denied'));
    await expect(shareViewAsImage(view, options)).resolves.toBe('failed');
  });

  test('on web it shares a PNG file, else downloads it', async () => {
    setOS('web');
    capture.mockResolvedValue('data:image/png;base64,AAAA');
    const share = jest.fn(async () => undefined);
    const click = jest.fn();
    const link = { href: '', download: '', click, remove: jest.fn() };
    const globals = globalThis as unknown as Record<string, unknown>;
    const saved = { navigator: globals.navigator, fetch: globals.fetch, document: globals.document };
    globals.fetch = jest.fn(async () => ({ blob: async () => new Blob(['png']) }));
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { share, canShare: () => true } });
    await expect(shareViewAsImage(view, options)).resolves.toBe('web-shared');
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ title: options.title, files: [expect.any(File)] }));

    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} });
    globals.document = { createElement: () => link, body: { appendChild: jest.fn() } };
    await expect(shareViewAsImage(view, options)).resolves.toBe('downloaded');
    expect(link).toMatchObject({ href: 'data:image/png;base64,AAAA', download: options.fileName });
    expect(click).toHaveBeenCalled();

    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: saved.navigator });
    globals.fetch = saved.fetch;
    globals.document = saved.document;
    capture.mockResolvedValue('file:///tmp/courio-share.png');
  });
});

describe('useShareAsImage', () => {
  test('shows a loading flag while sharing and a toast on the text fallback', async () => {
    available.mockResolvedValueOnce(false);
    const info = jest.spyOn(toast, 'info');
    const { result } = await renderHook(() => useShareAsImage({ current: view }, options));
    let pending: Promise<unknown> = Promise.resolve();
    await act(async () => {
      pending = result.current.share();
    });
    await act(async () => {
      await pending;
    });
    expect(result.current.sharing).toBe(false);
    expect(info).toHaveBeenCalledWith('Details copied', expect.any(String));
  });

  test('ignores a second tap while a share is running and toasts errors', async () => {
    shareAsync.mockRejectedValueOnce(new Error('dismissed badly'));
    const error = jest.spyOn(toast, 'error');
    const { result } = await renderHook(() => useShareAsImage({ current: view }, options));
    let outcomes: unknown[] = [];
    await act(async () => {
      outcomes = await Promise.all([result.current.share(), result.current.share()]);
    });
    expect(outcomes).toEqual(['failed', 'failed']);
    expect(shareAsync).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith('Could not share', expect.any(String));
  });
});

describe('ShareCard', () => {
  const light = buildTheme(themePresets.courio, 'light');
  const card = (
    <ShareCapture ref={{ current: null }}>
      <ShareCard eyebrow="Receipt" title="$15.70" subtitle="SoHo → Williamsburg" status={{ label: 'Paid', tone: 'success' }} lines={[{ label: 'Total', value: '$15.70', strong: true }]} code="CR-48213" />
    </ShareCapture>
  );

  test.each(['light', 'dark'] as const)('renders with light tokens when the app is %s', async (scheme) => {
    await renderWithProviders(card, { scheme });
    const hidden = { includeHiddenElements: true };
    expect(screen.queryByText('SoHo → Williamsburg')).toBeNull();
    expect(screen.getByText('SoHo → Williamsburg', hidden)).toBeTruthy();
    expect(screen.getByText('Paid', hidden)).toBeTruthy();
    expect(screen.getByLabelText('Barcode for CR-48213', hidden)).toBeTruthy();
    expect(StyleSheet.flatten(screen.getByText('Total', hidden).props.style).color).toBe(light.colors.text);
  });
});

import { useState } from 'react';
import { AccessibilityInfo, Text } from 'react-native';
import { createGestureController, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { makeMutable } from 'react-native-reanimated';

import { ActionSheet, BottomSheet, Button, Dialog, HoldToConfirm, shouldConfirmSwipe, SwipeToConfirm, toast, type SnapPoint } from '@/design-system';
import type { MotionPreference } from '@/store';
import { act, fireEvent, renderWithProviders, resetAppState, screen, userEvent } from '@/test-utils';

const advance = (ms: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });

beforeEach(() => {
  resetAppState();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

const motions: MotionPreference[] = ['full', 'reduced'];

function SheetHarness({ onClose }: { onClose?: () => void }) {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button label="Choose vehicle" onPress={() => setVisible(true)} />
      <BottomSheet
        visible={visible}
        title="Vehicle"
        onClose={() => {
          onClose?.();
          setVisible(false);
        }}
      >
        <Text>Bike up to 8 kg</Text>
      </BottomSheet>
    </>
  );
}

describe.each(motions)('BottomSheet (motion: %s)', (motion) => {
  it('opens, closes from the backdrop and unmounts after the exit animation', async () => {
    const onClose = jest.fn();
    await renderWithProviders(<SheetHarness onClose={onClose} />, { motion });
    expect(screen.queryByText('Bike up to 8 kg')).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Choose vehicle' }));
    await advance(600);
    expect(screen.getByText('Bike up to 8 kg')).toBeOnTheScreen();
    expect(screen.getByText('Vehicle')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Close', includeHiddenElements: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
    await advance(600);
    expect(screen.queryByText('Bike up to 8 kg')).not.toBeOnTheScreen();
  });
});

describe('BottomSheet options', () => {
  it('moves screen-reader focus to the title when a modal sheet opens', async () => {
    const send = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => undefined);
    await renderWithProviders(
      <BottomSheet visible onClose={jest.fn()} title="Pickup from">
        <Text>Body</Text>
      </BottomSheet>,
    );
    await advance(600);
    expect(send).toHaveBeenCalledWith(expect.anything(), 'focus');
    expect(screen.getByRole('header', { name: 'Pickup from' })).toBeOnTheScreen();
    send.mockRestore();
  });

  it('cannot be dismissed from the backdrop when not dismissible', async () => {
    const onClose = jest.fn();
    await renderWithProviders(
      <BottomSheet visible dismissible={false} onClose={onClose} title="Payment">
        <Text>Processing</Text>
      </BottomSheet>,
    );
    await advance(600);
    expect(screen.queryByRole('button', { name: 'Close', includeHiddenElements: true })).not.toBeOnTheScreen();
    await fireEvent(screen.getByLabelText('Payment'), 'accessibilityEscape');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes on the screen-reader escape gesture', async () => {
    const onClose = jest.fn();
    await renderWithProviders(
      <BottomSheet visible onClose={onClose} title="Filters">
        <Text>Status</Text>
      </BottomSheet>,
    );
    await advance(600);
    await fireEvent(screen.getByLabelText('Filters'), 'accessibilityEscape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('has no phantom close control when onClose is missing', async () => {
    await renderWithProviders(
      <BottomSheet visible title="Receipt">
        <Text>Paid</Text>
      </BottomSheet>,
    );
    await advance(600);
    expect(screen.getByText('Paid')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Close', includeHiddenElements: true })).not.toBeOnTheScreen();
  });

  it('re-snaps when its snap points change', async () => {
    const position = makeMutable(0);
    function Harness({ points }: { points: readonly SnapPoint[] }) {
      return (
        <BottomSheet modal={false} snapPoints={points} position={position} title="Courier">
          <Text>Marco</Text>
        </BottomSheet>
      );
    }
    const view = await renderWithProviders(<Harness points={[200, 600]} />);
    await advance(800);
    expect(Math.round(position.value)).toBe(200);
    await view.rerender(<Harness points={[400, 600]} />);
    await advance(800);
    expect(Math.round(position.value)).toBe(400);
  });

  it('renders inline (non-modal) sheets without a backdrop', async () => {
    await renderWithProviders(
      <BottomSheet modal={false} snapPoints={[120, '60%']} title="Courier">
        <Text>Marco is 1.2 km away</Text>
      </BottomSheet>,
    );
    await advance(600);
    expect(screen.getByText('Marco is 1.2 km away')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Close', includeHiddenElements: true })).not.toBeOnTheScreen();
  });
});

describe('Dialog and ActionSheet', () => {
  it('Dialog closes before running the chosen action', async () => {
    const order: string[] = [];
    await renderWithProviders(
      <Dialog
        visible
        onClose={() => order.push('close')}
        title="Cancel this order?"
        message="Your courier is already on the way."
        actions={[
          { label: 'Keep order', tone: 'cancel' },
          { label: 'Cancel order', tone: 'danger', onPress: () => order.push('cancel') },
        ]}
      />,
    );
    await advance(400);
    expect(screen.getByText('Cancel this order?')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel order' }));
    expect(order).toEqual(['close', 'cancel']);
  });

  it('ActionSheet runs an option and offers a cancel row', async () => {
    const onClose = jest.fn();
    const onPress = jest.fn();
    await renderWithProviders(<ActionSheet visible onClose={onClose} title="Share tracking" options={[{ label: 'Copy link', onPress }, { label: 'Disabled', disabled: true }]} />);
    await advance(400);
    await fireEvent.press(screen.getByRole('button', { name: 'Copy link' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe('Toast', () => {
  it('shows, auto-dismisses and advances the queue', async () => {
    await renderWithProviders(<Text>Screen</Text>);
    await act(async () => {
      toast.success('Address saved');
      toast.error('Card declined', 'Try another method');
    });
    expect(screen.getByRole('alert', { name: 'Address saved' })).toBeOnTheScreen();
    expect(screen.queryByText('Card declined')).not.toBeOnTheScreen();

    await advance(2900);
    expect(screen.queryByText('Address saved')).not.toBeOnTheScreen();
    expect(screen.getByRole('alert', { name: 'Card declined. Try another method' })).toBeOnTheScreen();
  });

  it('keeps only the latest three queued toasts', async () => {
    await renderWithProviders(<Text>Screen</Text>);
    await act(async () => {
      ['One', 'Two', 'Three', 'Four', 'Five'].forEach((title) => toast.show({ title }));
    });
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) {
      const alert = screen.queryByRole('alert');
      if (alert) seen.push(String(alert.props.accessibilityLabel));
      await advance(2900);
    }
    expect(seen).toEqual(['One', 'Three', 'Four', 'Five']);
  });

  it('dismisses a specific toast by id, from the screen or the queue', async () => {
    await renderWithProviders(<Text>Screen</Text>);
    let queued = 0;
    await act(async () => {
      toast.show({ title: 'First' });
      queued = toast.show({ title: 'Second' });
      toast.show({ title: 'Third' });
    });
    await act(async () => toast.dismiss(queued));
    expect(screen.getByRole('alert', { name: 'First' })).toBeOnTheScreen();
    await act(async () => toast.dismiss(9999));
    expect(screen.getByRole('alert', { name: 'First' })).toBeOnTheScreen();
    await advance(2900);
    expect(screen.getByRole('alert', { name: 'Third' })).toBeOnTheScreen();
  });

  it('dismisses on tap and runs its action once', async () => {
    const undo = jest.fn();
    await renderWithProviders(<Text>Screen</Text>);
    await act(async () => {
      toast.show({ title: 'Address removed', action: { label: 'Undo', onPress: undo } });
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(undo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Address removed')).not.toBeOnTheScreen();

    await act(async () => {
      toast.comingSoon('Live chat');
    });
    expect(screen.getByText('Live chat is coming soon')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('alert'));
    expect(screen.queryByText('Live chat is coming soon')).not.toBeOnTheScreen();
  });
});

describe.each(motions)('SwipeToConfirm (motion: %s)', (motion) => {
  async function setup(props: { disabled?: boolean } = {}) {
    const onConfirm = jest.fn();
    await renderWithProviders(<SwipeToConfirm testID="swipe" label="Swipe to confirm pickup" confirmedLabel="Pickup confirmed" onConfirm={onConfirm} {...props} />, { motion });
    await fireEvent.layout(screen.getByTestId('swipe'), { width: 340, height: 60 });
    return { onConfirm, pan: createGestureController(getByGestureTestId('swipe-pan')) };
  }

  it('confirms once the thumb passes the threshold', async () => {
    const { onConfirm, pan } = await setup();
    await act(async () => {
      pan.begin();
      pan.activate();
      pan.update({ translationX: 300, velocityX: 0 });
      pan.end({ translationX: 300, velocityX: 0 });
    });
    await advance(400);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('Pickup confirmed')).toBeOnTheScreen();
  });

  it('springs back on a short swipe', async () => {
    const { onConfirm, pan } = await setup();
    await act(async () => {
      pan.begin();
      pan.activate();
      pan.update({ translationX: 80, velocityX: 0 });
      pan.end({ translationX: 80, velocityX: 0 });
    });
    await advance(400);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('ignores a fast flick that has not passed halfway', async () => {
    const { onConfirm, pan } = await setup();
    await act(async () => {
      pan.begin();
      pan.activate();
      pan.update({ translationX: 60, velocityX: 2000 });
      pan.end({ translationX: 60, velocityX: 2000 });
    });
    await advance(400);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('is exposed to screen readers as a button', async () => {
    await setup();
    expect(screen.getByRole('button', { name: 'Swipe to confirm pickup' })).toBeOnTheScreen();
  });

  it('confirms through the screen-reader activate action, but not when disabled', async () => {
    const { onConfirm } = await setup();
    await fireEvent(screen.getByTestId('swipe'), 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

describe('SwipeToConfirm disabled', () => {
  it('ignores the activate action', async () => {
    const onConfirm = jest.fn();
    await renderWithProviders(<SwipeToConfirm testID="swipe" label="Swipe to pay" onConfirm={onConfirm} disabled />);
    await fireEvent(screen.getByTestId('swipe'), 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByTestId('swipe')).toBeDisabled();
  });
});

describe.each(motions)('HoldToConfirm (motion: %s)', (motion) => {
  it('confirms only after the full hold, never on press-in', async () => {
    const onConfirm = jest.fn();
    await renderWithProviders(<HoldToConfirm label="Hold to delete account" duration={1600} onConfirm={onConfirm} />, { motion });
    const button = screen.getByRole('button', { name: 'Hold to delete account' });
    await fireEvent(button, 'pressIn');
    await advance(50);
    expect(onConfirm).not.toHaveBeenCalled();
    await advance(1000);
    expect(onConfirm).not.toHaveBeenCalled();
    await advance(700);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Done')).toBeOnTheScreen();
  });

  it('resets when released early', async () => {
    const onConfirm = jest.fn();
    await renderWithProviders(<HoldToConfirm label="Hold to cancel" duration={1600} onConfirm={onConfirm} />, { motion });
    const button = screen.getByRole('button', { name: 'Hold to cancel' });
    await fireEvent(button, 'pressIn');
    await advance(600);
    await fireEvent(button, 'pressOut');
    await advance(2000);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText('Hold to cancel')).toBeOnTheScreen();
  });
});

describe('shouldConfirmSwipe', () => {
  it('needs the far threshold, or a fling past halfway', () => {
    expect(shouldConfirmSwipe(90, 100, 0)).toBe(true);
    expect(shouldConfirmSwipe(60, 100, 1200)).toBe(true);
    expect(shouldConfirmSwipe(30, 100, 5000)).toBe(false);
    expect(shouldConfirmSwipe(60, 100, 500)).toBe(false);
    expect(shouldConfirmSwipe(0, 0, 5000)).toBe(false);
  });
});

describe('HoldToConfirm accessibility', () => {
  it('ignores the activate action when disabled', async () => {
    const onConfirm = jest.fn();
    await renderWithProviders(<HoldToConfirm label="Hold to pay" onConfirm={onConfirm} disabled />);
    await fireEvent(screen.getByRole('button', { name: 'Hold to pay' }), 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('confirms through the activate action', async () => {
    const onConfirm = jest.fn();
    await renderWithProviders(<HoldToConfirm label="Hold to end shift" onConfirm={onConfirm} />);
    await fireEvent(screen.getByRole('button', { name: 'Hold to end shift' }), 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('works with userEvent long press as a real user hold', async () => {
    const onConfirm = jest.fn();
    await renderWithProviders(<HoldToConfirm label="Hold to confirm" duration={800} onConfirm={onConfirm} />);
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.longPress(screen.getByRole('button', { name: 'Hold to confirm' }), { duration: 1000 });
    await advance(100);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

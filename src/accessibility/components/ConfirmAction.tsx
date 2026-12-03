import { Check } from 'lucide-react-native';
import { useState } from 'react';

import { feedback } from '@/audio';
import { Button, HoldToConfirm, SwipeToConfirm } from '@/design-system';

import { announce } from '../announce';
import { useA11y } from '../use-a11y';

type Shared = {
  label: string;
  confirmedLabel?: string;
  onConfirm: () => void;
  disabled?: boolean;
  // Hint read with the plain-button alternative, e.g. "Pays 24 dollars".
  accessibilityHint?: string;
  testID?: string;
};

export type ConfirmActionProps =
  | (Shared & { gesture?: 'swipe'; tone?: 'primary' | 'success' | 'danger' })
  | (Shared & { gesture: 'hold'; tone?: 'primary' | 'danger'; holdingLabel?: string; duration?: number });

// A swipe or hold confirmation that becomes one plain button under Tap alternatives or a screen reader.
export function ConfirmAction(props: ConfirmActionProps) {
  const { tapAlternatives } = useA11y();
  const [done, setDone] = useState(false);
  const { label, onConfirm, disabled, testID, accessibilityHint } = props;
  const confirmedLabel = props.confirmedLabel ?? (props.gesture === 'hold' ? 'Done' : 'Confirmed');

  if (!tapAlternatives) {
    if (props.gesture === 'hold') {
      return <HoldToConfirm label={label} holdingLabel={props.holdingLabel} confirmedLabel={confirmedLabel} onConfirm={onConfirm} duration={props.duration} tone={props.tone} disabled={disabled} />;
    }
    return <SwipeToConfirm label={label} confirmedLabel={confirmedLabel} onConfirm={onConfirm} disabled={disabled} tone={props.tone} testID={testID} />;
  }

  const confirm = () => {
    if (done) return;
    setDone(true);
    if (props.gesture === 'hold') feedback.confirm();
    else feedback.swipeComplete();
    announce(confirmedLabel);
    onConfirm();
  };

  return (
    <Button
      testID={testID}
      label={done ? confirmedLabel : label}
      leftIcon={done ? Check : undefined}
      variant={props.tone === 'danger' ? 'danger' : 'primary'}
      disabled={disabled || done}
      accessibilityHint={done ? undefined : (accessibilityHint ?? 'Double tap to confirm')}
      onPress={confirm}
    />
  );
}

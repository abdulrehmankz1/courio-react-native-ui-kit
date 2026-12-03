import { useState } from 'react';

import { HANDOFF_PIN_LENGTH, isPickupPinValid } from '../logic';
import { usePinCode } from './use-pin-code';

export function usePickupForm(checkCount: number) {
  const [scanned, setScanned] = useState(false);
  const [checked, setChecked] = useState<readonly boolean[]>(() => Array.from({ length: checkCount }, () => false));
  const { pin, setPin, error, check } = usePinCode();

  const toggle = (index: number, value: boolean) => setChecked((prev) => prev.map((c, i) => (i === index ? value : c)));

  const allChecked = checked.every(Boolean);
  const step = !scanned ? 0 : !allChecked ? 1 : 2;
  const ready = scanned && allChecked && pin.length === HANDOFF_PIN_LENGTH;

  const submit = () => check(isPickupPinValid(pin), "That PIN doesn't match. Ask the sender to check it.");

  return { scanned, scan: () => setScanned(true), checked, toggle, pin, setPin, error, step, ready, submit };
}

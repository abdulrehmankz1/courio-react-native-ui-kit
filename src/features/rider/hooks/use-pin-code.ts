import { useState } from 'react';

import { feedback } from '@/audio';
import { sanitizeDigits } from '@/components';

import { HANDOFF_PIN_LENGTH } from '../logic';

// A short numeric code field shared by the pickup and drop-off checks.
export function usePinCode(length = HANDOFF_PIN_LENGTH) {
  const [pin, setPinValue] = useState('');
  const [error, setError] = useState<string>();

  const setPin = (value: string) => {
    setPinValue(sanitizeDigits(value, length));
    setError(undefined);
  };

  const check = (valid: boolean, message: string) => {
    if (valid) return true;
    feedback.error();
    setError(message);
    return false;
  };

  return { pin, setPin, error, check };
}

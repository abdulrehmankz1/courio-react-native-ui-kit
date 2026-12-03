import { useState } from 'react';

import { isProofReady, isRecipientPinValid, type ProofMethod } from '../logic';
import { usePinCode } from './use-pin-code';

export function useDropoffProof() {
  const [method, setMethod] = useState<ProofMethod>('photo');
  const [photo, setPhoto] = useState(false);
  const { pin, setPin, error, check } = usePinCode();
  const [strokes, setStrokes] = useState<string[]>([]);

  const submit = () => check(method !== 'pin' || isRecipientPinValid(pin), "That code doesn't match. Ask the recipient to check their app.");

  return { method, setMethod, photo, takePhoto: () => setPhoto(true), pin, setPin, strokes, setStrokes, error, ready: isProofReady(method, { photo, pin, strokes }), submit };
}

import { isWeb } from './platform';

let keyboardModality = false;
let installed = false;

// Tracks whether the last interaction was the keyboard, so focus rings only show for keyboard focus (CSS :focus-visible semantics).
export function installFocusVisible() {
  if (!isWeb || installed || typeof document === 'undefined') return;
  installed = true;
  document.addEventListener('keydown', (e) => {
    if (!e.metaKey && !e.altKey && !e.ctrlKey) keyboardModality = true;
  }, true);
  const pointer = () => {
    keyboardModality = false;
  };
  document.addEventListener('pointerdown', pointer, true);
  document.addEventListener('mousedown', pointer, true);
  document.addEventListener('touchstart', pointer, true);
}

export function isKeyboardModality() {
  return keyboardModality;
}

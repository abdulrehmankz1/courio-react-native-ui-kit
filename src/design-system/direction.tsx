import { createContext, useContext } from 'react';

export type LayoutDirection = 'ltr' | 'rtl';

const DirectionContext = createContext<LayoutDirection>('ltr');

// Set once at the root from the app language; Expo Go cannot rely on I18nManager.isRTL.
export const DirectionProvider = DirectionContext.Provider;

export const useIsRTL = () => useContext(DirectionContext) === 'rtl';

// Wraps a run (order code, plate, card number) in LRI/PDI so RTL bidi never reorders its parts.
export const isolateLtr = (value: string | number) => `\u2066${value}\u2069`;

// For codes inside a longer label (ListRow titles, Tag text): isolates only in RTL, so LTR strings stay byte-identical.
export function useLtrRun() {
  const rtl = useIsRTL();
  return (value: string | number) => (rtl ? isolateLtr(value) : String(value));
}

import { router } from 'expo-router';
import { useCallback } from 'react';

import { beginSignIn, signInWithProvider, type AuthProvider } from './api';

export function useSocialSignIn() {
  return useCallback((provider: AuthProvider) => {
    beginSignIn(() => signInWithProvider(provider));
    router.push({ pathname: '/signing-in', params: { via: provider } });
  }, []);
}

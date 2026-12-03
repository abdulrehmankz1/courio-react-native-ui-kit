import { delay, ServiceError } from '@/services';

export const DEMO_OTP = '123456';
export const DEMO_PIN = '2580';

export type AuthProvider = 'apple' | 'google';
export type Session = { userId: string; email?: string; phone?: string };

const DEMO_USER = 'usr_leila';

// Mock auth: replace each body with your API call (same signatures), e.g. `return http.post('/auth/login', { email, password })`.
export async function signInWithEmail(email: string, password: string): Promise<Session> {
  await delay(700);
  if (!email.includes('@') || password.length < 8) throw new ServiceError('invalid', 'Check your email and password, then try again.');
  return { userId: DEMO_USER, email: email.trim().toLowerCase() };
}

export async function signInWithProvider(provider: AuthProvider): Promise<Session> {
  await delay(600);
  return { userId: DEMO_USER, email: provider === 'apple' ? 'leila.h@privaterelay.example' : 'leila.haddad@example.com' };
}

export async function createAccount(input: { name: string; email: string; password: string }): Promise<Session> {
  await delay(800);
  return { userId: DEMO_USER, email: input.email.trim().toLowerCase() };
}

export async function requestOtp(phone: string): Promise<{ phone: string; resendIn: number }> {
  await delay(600);
  return { phone, resendIn: 30 };
}

export async function verifyOtp(phone: string, code: string): Promise<Session> {
  await delay(650);
  if (code !== DEMO_OTP) throw new ServiceError('invalid', 'That code doesn’t match. Check the SMS and try again.');
  return { userId: DEMO_USER, phone };
}

export async function sendPasswordReset(email: string): Promise<{ email: string }> {
  await delay(800);
  return { email: email.trim().toLowerCase() };
}

export async function resetPassword(password: string): Promise<void> {
  await delay(800);
  if (password.length < 8) throw new ServiceError('invalid', 'Choose a password with at least 8 characters.');
}

export async function resendVerification(email: string): Promise<{ email: string }> {
  await delay(600);
  return { email };
}

let pending: Promise<Session> | null = null;

export function beginSignIn(task: () => Promise<Session>) {
  pending = task();
  pending.catch(() => undefined);
}

// Only a sign-in started from a form counts; opening /signing-in directly never creates a session.
export function takePendingSignIn(): Promise<Session> {
  const task = pending ?? Promise.reject(new ServiceError('invalid', 'No sign-in is in progress. Sign in to continue.'));
  pending = null;
  return task;
}

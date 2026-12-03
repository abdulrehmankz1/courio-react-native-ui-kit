import { EMAIL_PATTERN } from '@/components';
import type { TeamMember, TeamRole } from '@/services';

export const INVITE_ROLES: readonly Exclude<TeamRole, 'owner'>[] = ['admin', 'dispatcher', 'viewer'];

export const isEmail = (value: string) => EMAIL_PATTERN.test(value.trim());

export function inviteError(email: string, members: readonly Pick<TeamMember, 'email' | 'status'>[]): string | undefined {
  if (!isEmail(email)) return 'Enter a valid email address';
  const clean = email.trim().toLowerCase();
  const existing = members.find((m) => m.email.toLowerCase() === clean);
  if (!existing) return undefined;
  return existing.status === 'invited' ? 'Already invited. Resend it from their row.' : 'Already on your team';
}

export function memberFromEmail(email: string, role: TeamRole): TeamMember {
  const clean = email.trim().toLowerCase();
  const local = clean.split('@')[0];
  const parts = local.split(/[._-]+/).filter(Boolean);
  const name = parts.map((p) => p[0].toUpperCase() + p.slice(1)).join(' ') || clean;
  const initials = (parts.length > 1 ? parts[0][0] + parts[1][0] : local.slice(0, 2)).toUpperCase();
  return { id: `tm_${clean}`, name, email: clean, initials, role, status: 'invited' };
}

export const countByRole = (members: readonly TeamMember[], role: TeamRole | 'all') => (role === 'all' ? members.length : members.filter((m) => m.role === role).length);

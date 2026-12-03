import type { User } from '../types';
import { daysFromNow } from './base';

export const currentUser: User = {
  id: 'usr_leila',
  name: 'Leila Haddad',
  firstName: 'Leila',
  email: 'leila.haddad@example.com',
  phone: '+13475550142',
  initials: 'LH',
  city: 'New York',
  accountType: 'personal',
  memberSince: daysFromNow(-412),
  plan: 'plus',
  verified: true,
  referralCode: 'LEILA-7Q4K',
};

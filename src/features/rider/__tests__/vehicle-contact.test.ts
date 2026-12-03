import { router } from 'expo-router';

import { riderDocuments } from '@/services/fixtures/rider';

import { jobContact } from '../job-contact';
import { registrationSummary } from '../logic';

jest.mock('expo-router', () => ({ ...jest.requireActual('expo-router'), router: { push: jest.fn() } }));

const withStatus = (status: (typeof riderDocuments)[number]['status']) => riderDocuments.map((d) => (d.kind === 'vehicle_registration' ? { ...d, status } : d));

test('registration status follows the documents, not a fixed label', () => {
  expect(registrationSummary(undefined)).toBeNull();
  expect(registrationSummary(withStatus('in_review'))).toMatchObject({ status: 'in_review' });
  expect(registrationSummary(withStatus('approved'))?.message).toMatch(/Verified/);
  expect(registrationSummary(riderDocuments)?.message).toMatch(/blurry/);
  expect(registrationSummary(withStatus('missing'))).toMatchObject({ status: 'missing' });
});

test('rider call, message and report open the shared screens for the order', () => {
  const contact = jobContact('ord_48213');
  contact.call();
  contact.message();
  contact.report();
  expect(router.push).toHaveBeenNthCalledWith(1, { pathname: '/call/[id]', params: { id: 'ord_48213', party: 'customer' } });
  expect(router.push).toHaveBeenNthCalledWith(2, { pathname: '/chat/[id]', params: { id: 'ord_48213' } });
  expect(router.push).toHaveBeenNthCalledWith(3, { pathname: '/report/[id]', params: { id: 'ord_48213' } });
});

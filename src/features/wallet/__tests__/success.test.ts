import { isIssuedReference, makeReference, parseSuccessParams } from '../success';

describe('parseSuccessParams', () => {
  const ref = makeReference('CRT');

  it('accepts a receipt this session produced', () => {
    expect(parseSuccessParams({ kind: 'topup', amount: '50', currency: 'USD', detail: 'Visa', ref })).toMatchObject({ kind: 'topup', money: { amount: 50, currency: 'USD' }, reference: ref });
    expect(parseSuccessParams({ kind: 'card', detail: 'Leila · 4242', ref })?.money).toBeUndefined();
  });

  it('rejects links that never came from a payment', () => {
    expect(isIssuedReference('CRT-0000-0000')).toBe(false);
    expect(parseSuccessParams({ kind: 'topup', amount: '5', currency: 'USD' })).toBeNull();
    expect(parseSuccessParams({ kind: 'topup', amount: '5', currency: 'USD', ref: 'CRT-1000-1000' })).toBeNull();
  });

  it('rejects an unknown kind, currency or amount', () => {
    expect(parseSuccessParams({ kind: 'refund' as 'topup', amount: '5', currency: 'USD', ref })).toBeNull();
    expect(parseSuccessParams({ kind: 'topup', amount: '5', currency: 'XYZ' as 'USD', ref })).toBeNull();
    expect(parseSuccessParams({ kind: 'topup', amount: '5', currency: 'usd' as 'USD', ref })).toBeNull();
    for (const amount of ['abc', '', '-3', '0', 'Infinity']) expect(parseSuccessParams({ kind: 'topup', amount, currency: 'USD', ref })).toBeNull();
    expect(parseSuccessParams({ kind: 'plan', amount: '9', currency: 'USD', ref, trial: 'x' })).toBeNull();
  });
});

import { addresses } from '@/services/fixtures/addresses';

import { addressSchema, countryCodeOf, emptyAddressForm, postalLabel, toAddressForm, toAddressInput } from '../address-logic';
import { useAddressBook } from '../address-store';

const valid = { ...emptyAddressForm(), label: 'Gym', line1: '12 Berry St', city: 'New York', contactName: 'Leila', phone: '+1 347 555 0142' };
const sam = addresses.find((a) => a.id === 'adr_sam')!;

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('per-country address rules', () => {
  test('maps fixture country names to ISO codes', () => {
    expect(countryCodeOf('United Kingdom')).toBe('GB');
    expect(countryCodeOf('Japan')).toBe('JP');
    expect(countryCodeOf('United Arab Emirates')).toBe('AE');
    expect(countryCodeOf('Narnia')).toBe('US');
  });

  test('validates the postcode against the chosen country', () => {
    expect(addressSchema.safeParse({ ...valid, country: 'GB', postcode: 'E8 1BG' }).success).toBe(true);
    expect(addressSchema.safeParse({ ...valid, country: 'US', postcode: 'E8 1BG' }).success).toBe(false);
    expect(addressSchema.safeParse({ ...valid, country: 'US', postcode: '11211' }).success).toBe(true);
    expect(postalLabel('US')).toBe('ZIP code');
    expect(postalLabel('GB')).toBe('Postcode');
  });

  test('editing keeps the saved country and postcode', () => {
    expect(toAddressForm(sam)).toMatchObject({ country: 'GB', postcode: 'E8 1BG' });
  });
});

describe('address book', () => {
  test('save, edit and delete persist in the service', async () => {
    const before = useAddressBook.getState().revision;
    const create = useAddressBook.getState().save(toAddressInput({ ...valid, country: 'GB', city: 'London', postcode: 'n1 9gu' }, { lat: 51.5, lng: -0.1 }));
    await jest.advanceTimersByTimeAsync(500);
    const saved = await create;
    expect(saved).toMatchObject({ country: 'United Kingdom', postcode: 'N1 9GU', lat: 51.5 });
    expect(addresses.some((a) => a.id === saved.id)).toBe(true);
    const edit = useAddressBook.getState().save({ ...saved, label: 'Climbing gym' });
    await jest.advanceTimersByTimeAsync(500);
    await edit;
    expect(addresses.find((a) => a.id === saved.id)?.label).toBe('Climbing gym');
    const remove = useAddressBook.getState().remove(saved.id);
    await jest.advanceTimersByTimeAsync(500);
    await remove;
    expect(addresses.some((a) => a.id === saved.id)).toBe(false);
    expect(useAddressBook.getState().revision).toBe(before + 3);
  });

  test('the default pickup cannot be deleted', async () => {
    const remove = useAddressBook.getState().remove('adr_home');
    const check = expect(remove).rejects.toThrow(/default/);
    await jest.advanceTimersByTimeAsync(500);
    await check;
  });
});

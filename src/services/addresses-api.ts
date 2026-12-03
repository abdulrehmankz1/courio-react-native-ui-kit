import { delay } from './api';
import { ServiceError } from './errors';
import * as fx from './fixtures';
import { initials } from './format';
import type { Address, Contact } from './types';

export type AddressInput = Omit<Address, 'id'> & { id?: string };

let nextId = 1;

// Saves into the in-memory address book; a default place clears the flag on the others.
export async function saveAddress(input: AddressInput): Promise<Address> {
  await delay(400);
  const id = input.id ?? `adr_new_${nextId++}`;
  const saved: Address = { ...input, id };
  const index = fx.addresses.findIndex((a) => a.id === id);
  if (input.id && index < 0) throw new ServiceError('not_found', `Address ${id} was not found`);
  if (saved.isDefault) fx.addresses.forEach((a) => (a.isDefault = false));
  if (index >= 0) fx.addresses[index] = saved;
  else fx.addresses.push(saved);
  return { ...saved };
}

export async function deleteAddress(id: string): Promise<void> {
  await delay(300);
  const index = fx.addresses.findIndex((a) => a.id === id);
  if (index < 0) throw new ServiceError('not_found', `Address ${id} was not found`);
  if (fx.addresses[index].isDefault) throw new ServiceError('invalid', 'Choose another default pickup before deleting this one');
  fx.addresses.splice(index, 1);
}

export type ContactInput = Pick<Contact, 'name' | 'phone' | 'city' | 'favourite'>;

// Adds to the in-memory address book; a contact with the same phone is rejected.
export async function saveContact(input: ContactInput): Promise<Contact> {
  await delay(400);
  const name = input.name.trim();
  if (fx.contacts.some((c) => c.phone === input.phone)) throw new ServiceError('invalid', 'This number is already in your address book');
  const saved: Contact = { ...input, name, city: input.city.trim(), id: `ct_new_${nextId++}`, initials: initials(name) };
  fx.contacts.push(saved);
  return { ...saved };
}

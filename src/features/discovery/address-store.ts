import { create } from 'zustand';

import { deleteAddress, saveAddress, type Address, type AddressInput } from '@/services';

type AddressBookState = {
  // Bumped after every write so lists that read the address book refetch.
  revision: number;
  save: (input: AddressInput) => Promise<Address>;
  remove: (id: string) => Promise<void>;
};

export const useAddressBook = create<AddressBookState>()((set) => ({
  revision: 0,
  save: async (input) => {
    const saved = await saveAddress(input);
    set((s) => ({ revision: s.revision + 1 }));
    return saved;
  },
  remove: async (id) => {
    await deleteAddress(id);
    set((s) => ({ revision: s.revision + 1 }));
  },
}));

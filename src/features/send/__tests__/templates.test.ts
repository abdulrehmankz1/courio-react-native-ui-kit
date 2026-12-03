import { getTemplates, saveTemplate, type Address } from '@/services';

import { templateFromDraft } from '../send-logic';

const drop = { id: 'adr_mom', label: 'Mom' } as Address;

describe('save current parcel', () => {
  test('a template keeps the draft parcel, vehicle and drop-off', () => {
    const t = templateFromDraft({ package: { size: 'M', weightKg: 3, description: '  Vinyl records ', fragile: true }, vehicleId: 'veh_car', drop });
    expect(t).toEqual({ name: 'Vinyl records', package: { size: 'M', weightKg: 3, description: 'Vinyl records', fragile: true }, vehicle: 'car', dropAddressId: 'adr_mom' });
  });

  test('without a description the name falls back to size and destination', () => {
    const t = templateFromDraft({ package: { size: 'S', weightKg: 1, description: '', fragile: false }, vehicleId: null, drop: null });
    expect(t.name).toMatch(/parcel$/);
    expect(t.vehicle).toBe('bike');
    expect(t).not.toHaveProperty('dropAddressId');
  });

  test('saved templates are listed first', async () => {
    jest.useFakeTimers();
    const saving = saveTemplate(templateFromDraft({ package: { size: 'L', weightKg: 8, description: 'Winter coats', fragile: false }, vehicleId: 'veh_van', drop }));
    await jest.runAllTimersAsync();
    const saved = await saving;
    const listing = getTemplates();
    await jest.runAllTimersAsync();
    const list = await listing;
    expect(list[0]).toMatchObject({ id: saved.id, name: 'Winter coats', usedCount: 0, vehicle: 'van' });
    jest.useRealTimers();
  });

  test('a blank name is rejected', async () => {
    await expect(saveTemplate({ name: '  ', package: { size: 'S', weightKg: 1, description: '', fragile: false }, vehicle: 'bike' })).rejects.toThrow('Give the template a name');
  });
});

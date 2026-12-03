import { z } from 'zod';

import { describeMapPoint, postalError } from '@/components';
import { countryName, FALLBACK_COUNTRY, isPhoneCountry, phoneCountries, phoneSchema, type Address, type AddressInput, type PhoneCountryCode } from '@/services';

export const MAP_CENTER = { x: 195, y: 300 };

// The mini map is drawn around SoHo; new places start from there.
export const NEW_PLACE_ORIGIN = { lat: 40.7243, lng: -74.0018 };

export const describePin = describeMapPoint;

export const pinToLatLng = (base: Pick<Address, 'lat' | 'lng'>, p: { x: number; y: number }) => ({
  lat: Math.round((base.lat + (MAP_CENTER.y - p.y) * 0.00002) * 1e6) / 1e6,
  lng: Math.round((base.lng + (p.x - MAP_CENTER.x) * 0.000026) * 1e6) / 1e6,
});

const ALIASES: Record<string, PhoneCountryCode> = { 'united states': 'US', usa: 'US', 'united kingdom': 'GB', uk: 'GB', 'united arab emirates': 'AE', uae: 'AE' };

// Fixture addresses carry an English country name; forms work with ISO codes.
export function countryCodeOf(country: string): PhoneCountryCode {
  const key = country.trim().toLowerCase();
  if (ALIASES[key]) return ALIASES[key];
  const upper = country.trim().toUpperCase();
  if (isPhoneCountry(upper)) return upper;
  return phoneCountries().find((c) => c.name.toLowerCase() === key)?.code ?? FALLBACK_COUNTRY;
}

export const addressSchema = z
  .object({
    label: z.string().trim().min(2, 'Give this place a short name, like “Gym”'),
    kind: z.enum(['home', 'work', 'other']),
    line1: z.string().trim().min(5, 'Enter the street and number'),
    area: z.string().trim().optional(),
    city: z.string().trim().min(2, 'Enter the city'),
    country: z.string().refine((v): boolean => isPhoneCountry(v), 'Choose a country'),
    postcode: z.string().trim(),
    contactName: z.string().trim().min(2, 'Who should the courier ask for?'),
    phone: phoneSchema,
    isDefault: z.boolean(),
  })
  .superRefine((v, ctx) => {
    const message = v.postcode ? postalError(v.postcode, v.country) : undefined;
    if (message) ctx.addIssue({ code: 'custom', path: ['postcode'], message });
  });

export type AddressForm = z.infer<typeof addressSchema>;

export const emptyAddressForm = (country: PhoneCountryCode = FALLBACK_COUNTRY): AddressForm => ({ label: '', kind: 'other', line1: '', area: '', city: '', country, postcode: '', contactName: '', phone: '', isDefault: false });

export const toAddressForm = (a: Address): AddressForm => ({
  label: a.label,
  kind: a.kind,
  line1: a.line1,
  area: a.area,
  city: a.city,
  country: countryCodeOf(a.country),
  postcode: a.postcode ?? '',
  contactName: a.contactName,
  phone: a.phone,
  isDefault: a.isDefault,
});

export function toAddressInput(values: AddressForm, coords: Pick<Address, 'lat' | 'lng'>, id?: string): AddressInput {
  const code = isPhoneCountry(values.country) ? values.country : FALLBACK_COUNTRY;
  return {
    id,
    label: values.label.trim(),
    kind: values.kind,
    line1: values.line1.trim(),
    area: values.area?.trim() || values.city.trim(),
    city: values.city.trim(),
    country: countryName(code),
    postcode: values.postcode.trim().toUpperCase() || undefined,
    contactName: values.contactName.trim(),
    phone: values.phone,
    isDefault: values.isDefault,
    lat: coords.lat,
    lng: coords.lng,
  };
}

export const postalLabel = (country: string) => (country === 'US' ? 'ZIP code' : 'Postcode');

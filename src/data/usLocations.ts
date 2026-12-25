export const US_STATES = [
  'CA', 'AL', 'AK', 'AZ', 'AR', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN',
  'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH',
  'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT',
  'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
] as const;

export const US_STATE_NAMES: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida',
  GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana',
  IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine',
  MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi',
  MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire',
  NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota',
  OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island',
  SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
  VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin',
  WY: 'Wyoming',
};

// Fast offline map for common Greater Los Angeles ZIP codes (instant with zero network wait)
const LA_ZIP_MAP: Record<string, { city: string; state: string }> = {
  '90001': { city: 'Los Angeles', state: 'CA' },
  '90004': { city: 'Los Angeles', state: 'CA' },
  '90012': { city: 'Los Angeles', state: 'CA' },
  '90019': { city: 'Los Angeles', state: 'CA' },
  '90024': { city: 'Los Angeles', state: 'CA' },
  '90025': { city: 'Los Angeles', state: 'CA' },
  '90026': { city: 'Los Angeles', state: 'CA' },
  '90027': { city: 'Los Angeles', state: 'CA' },
  '90028': { city: 'Los Angeles', state: 'CA' },
  '90034': { city: 'Los Angeles', state: 'CA' },
  '90035': { city: 'Los Angeles', state: 'CA' },
  '90036': { city: 'Los Angeles', state: 'CA' },
  '90038': { city: 'Los Angeles', state: 'CA' },
  '90039': { city: 'Los Angeles', state: 'CA' },
  '90041': { city: 'Los Angeles', state: 'CA' },
  '90042': { city: 'Los Angeles', state: 'CA' },
  '90045': { city: 'Los Angeles', state: 'CA' },
  '90046': { city: 'West Hollywood', state: 'CA' },
  '90048': { city: 'Los Angeles', state: 'CA' },
  '90049': { city: 'Los Angeles', state: 'CA' },
  '90064': { city: 'Los Angeles', state: 'CA' },
  '90066': { city: 'Los Angeles', state: 'CA' },
  '90068': { city: 'Los Angeles', state: 'CA' },
  '90069': { city: 'West Hollywood', state: 'CA' },
  '90094': { city: 'Playa Vista', state: 'CA' },
  '90210': { city: 'Beverly Hills', state: 'CA' },
  '90211': { city: 'Beverly Hills', state: 'CA' },
  '90212': { city: 'Beverly Hills', state: 'CA' },
  '90230': { city: 'Culver City', state: 'CA' },
  '90232': { city: 'Culver City', state: 'CA' },
  '90245': { city: 'El Segundo', state: 'CA' },
  '90254': { city: 'Hermosa Beach', state: 'CA' },
  '90266': { city: 'Manhattan Beach', state: 'CA' },
  '90272': { city: 'Pacific Palisades', state: 'CA' },
  '90277': { city: 'Redondo Beach', state: 'CA' },
  '90291': { city: 'Venice', state: 'CA' },
  '90292': { city: 'Marina del Rey', state: 'CA' },
  '90293': { city: 'Playa del Rey', state: 'CA' },
  '90401': { city: 'Santa Monica', state: 'CA' },
  '90402': { city: 'Santa Monica', state: 'CA' },
  '90403': { city: 'Santa Monica', state: 'CA' },
  '90404': { city: 'Santa Monica', state: 'CA' },
  '90405': { city: 'Santa Monica', state: 'CA' },
  '90802': { city: 'Long Beach', state: 'CA' },
  '90803': { city: 'Long Beach', state: 'CA' },
  '91101': { city: 'Pasadena', state: 'CA' },
  '91104': { city: 'Pasadena', state: 'CA' },
  '91201': { city: 'Glendale', state: 'CA' },
  '91403': { city: 'Sherman Oaks', state: 'CA' },
  '91501': { city: 'Burbank', state: 'CA' },
  '91502': { city: 'Burbank', state: 'CA' },
  '91601': { city: 'North Hollywood', state: 'CA' },
  '91604': { city: 'Studio City', state: 'CA' },
};

export async function lookupZip(zip: string): Promise<{ city: string; state: string } | null> {
  const clean = zip.replace(/\D/g, '').slice(0, 5);
  if (clean.length !== 5) return null;
  if (LA_ZIP_MAP[clean]) return LA_ZIP_MAP[clean];
  try {
    const res = await fetch(`https://api.zippopotam.us/us/${clean}`);
    if (!res.ok) return null;
    const body = (await res.json()) as {
      places?: { 'place name': string; 'state abbreviation': string }[];
    };
    const place = body.places?.[0];
    if (!place) return null;
    return { city: place['place name'], state: place['state abbreviation'] };
  } catch {
    return null;
  }
}

export function formatUsPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length === 0) return '';
  if (digits.length < 4) return digits;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

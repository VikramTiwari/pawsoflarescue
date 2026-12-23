import type { CrmDog } from '../src/crm/types';
import { constantTimeEqual } from './auth';

export function csvCell(raw: unknown): string {
  const str = raw === null || raw === undefined ? '' : String(raw);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers.map(csvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(csvCell).join(','));
  }
  return lines.join('\r\n') + '\r\n';
}

export function xmlEscape(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildPetFeedJson(dogs: CrmDog[], baseUrl: string) {
  return {
    organization: 'Paws of L.A. Rescue',
    ein: '82-5522526',
    generatedAt: new Date().toISOString(),
    count: dogs.length,
    animals: dogs.map((d) => ({
      id: d.id,
      slug: d.slug,
      name: d.name,
      species: 'Dog',
      breed: d.breed,
      age: d.age,
      weight: d.weight,
      location: d.location,
      status: d.stage,
      url: `${baseUrl}/adoptabledogs/${encodeURIComponent(d.slug)}`,
      thumbnail: d.thumbnail.startsWith('http') ? d.thumbnail : `${baseUrl}${d.thumbnail}`,
      photos: d.gallery.map((g) => (g.startsWith('http') ? g : `${baseUrl}${g}`)),
      attributes: d.attributes,
      description: d.summaryParagraphs.join(' '),
      vaccinated: d.medical.vaccinated,
      spayedNeutered: d.medical.spayedNeutered,
      microchipped: d.medical.microchipped,
    })),
  };
}

export function buildPetFeedXml(dogs: CrmDog[], baseUrl: string): string {
  const items = dogs
    .map((d) => {
      const url = `${baseUrl}/adoptabledogs/${encodeURIComponent(d.slug)}`;
      const photos = d.gallery
        .map((g) => (g.startsWith('http') ? g : `${baseUrl}${g}`))
        .map((p) => `      <photo>${xmlEscape(p)}</photo>`)
        .join('\n');
      return `  <animal>
    <id>${xmlEscape(d.id)}</id>
    <name>${xmlEscape(d.name)}</name>
    <species>Dog</species>
    <breed>${xmlEscape(d.breed)}</breed>
    <age>${xmlEscape(d.age)}</age>
    <weight>${xmlEscape(d.weight)}</weight>
    <location>${xmlEscape(d.location)}</location>
    <status>${xmlEscape(d.stage)}</status>
    <url>${xmlEscape(url)}</url>
    <description>${xmlEscape(d.summaryParagraphs.join(' '))}</description>
    <vaccinated>${d.medical.vaccinated ? 'yes' : 'no'}</vaccinated>
    <spayedNeutered>${d.medical.spayedNeutered ? 'yes' : 'no'}</spayedNeutered>
    <microchipped>${d.medical.microchipped ? 'yes' : 'no'}</microchipped>
    <photos>
${photos}
    </photos>
  </animal>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<animals organization="Paws of L.A. Rescue" generatedAt="${xmlEscape(new Date().toISOString())}">
${items}
</animals>
`;
}

export async function verifyDonorboxSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  secret: string
): Promise<boolean> {
  if (!signatureHeader) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(rawBody)));
  const expectedHex = Array.from(sigBuf, (b) => b.toString(16).padStart(2, '0')).join('');
  const provided = signatureHeader.replace(/^sha256=/i, '').trim().toLowerCase();
  return constantTimeEqual(enc.encode(expectedHex), enc.encode(provided));
}

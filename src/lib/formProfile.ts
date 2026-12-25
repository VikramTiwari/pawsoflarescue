import type { WizardState, WizardValue } from '../components/ApplicationWizard';

const SHARED_PROFILE_KEY = 'polar_shared_form_profile_v1';

const REUSABLE_KEYS = [
  'firstName',
  'lastName',
  'fullName',
  'email',
  'cellPhone',
  'phone',
  'address',
  'city',
  'state',
  'zip',
  'dateOfBirth',
  'socialMedia',
  'housing',
  'homeTypes',
  'homeTypesOther',
  'yardTypes',
  'yardTypesOther',
  'vetInfo',
  'hasCurrentPets',
  'allergies',
  'idLastFour',
] as const;

export function saveSharedProfile(data: WizardState): void {
  try {
    const existing = loadSharedProfile();
    const next: Record<string, WizardValue> = { ...existing };
    for (const k of REUSABLE_KEYS) {
      const v = data[k];
      if (typeof v === 'string' && v.trim()) next[k] = v;
      else if (Array.isArray(v) && v.length > 0) next[k] = v;
    }
    if (!next.fullName && typeof next.firstName === 'string' && typeof next.lastName === 'string') {
      const combined = `${next.firstName.trim()} ${next.lastName.trim()}`.trim();
      if (combined) next.fullName = combined;
    }
    if (!next.phone && typeof next.cellPhone === 'string') next.phone = next.cellPhone;
    if (!next.cellPhone && typeof next.phone === 'string') next.cellPhone = next.phone;
    window.localStorage.setItem(SHARED_PROFILE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
}

export function loadSharedProfile(): Record<string, WizardValue> {
  try {
    const raw = window.localStorage.getItem(SHARED_PROFILE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, WizardValue>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getReusableMatches(current: WizardState): Record<string, WizardValue> {
  const saved = loadSharedProfile();
  const matches: Record<string, WizardValue> = {};
  for (const [k, v] of Object.entries(saved)) {
    if (!(k in current)) continue;
    const cur = current[k];
    const isEmpty =
      (typeof cur === 'string' && !cur.trim()) ||
      (Array.isArray(cur) && cur.length === 0);
    if (isEmpty) matches[k] = v;
  }
  return matches;
}

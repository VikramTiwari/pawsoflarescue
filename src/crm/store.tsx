import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { isStaffRole, type AuthUser, type UserRole } from '../portal/types';
import { resizeImageToWebp } from '../lib/resizeImage';
import { ADOPTABLE_DOGS } from '../data/dogs';
import { ToastBanner, type ToastMessage } from './ToastBanner';
import type {
  ActivityEntry,
  ApplicationStatus,
  ContactRole,
  CrmApplication,
  CrmContact,
  CrmDog,
  CrmDonation,
  CrmExpense,
  CrmMessage,
  CrmState,
  CrmTask,
  DogStage,
  StewardshipStatus,
  TaskStatus,
} from './types';

const STORAGE_KEY = 'polar_rescue_crm_v1';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildEmptyState(): CrmState {
  return {
    dogs: ADOPTABLE_DOGS.map((d) => ({
      id: `dog-${d.slug}`,
      slug: d.slug,
      name: d.name,
      shortSubtitle: d.shortSubtitle,
      age: d.age,
      weight: d.weight,
      breed: d.breed,
      location: d.locationNote ? 'Austin, TX' : 'Los Angeles, CA',
      locationNote: d.locationNote,
      attributes: d.attributes,
      summaryParagraphs: d.summaryParagraphs,
      fullBioParagraphs: d.fullBioParagraphs,
      thumbnail: d.thumbnail,
      gallery: d.gallery,
      stage: 'Available',
      intakeDate: '2025-01-01',
      source: 'City Shelter',
      showOnWebsite: true,
      medical: {
        wellnessExam: true,
        spayedNeutered: true,
        vaccinated: true,
        heartwormTest: true,
        fleaTick: true,
        dewormed: true,
        bloodPanel: true,
        microchipped: true,
      },
      notes: '',
    })),
    contacts: [],
    applications: [],
    donations: [],
    expenses: [],
    tasks: [],
    messages: [],
    activities: [],
  };
}

function loadFallbackState(): CrmState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildEmptyState();
    const parsed = JSON.parse(raw) as Partial<CrmState>;
    const base = buildEmptyState();
    if (!Array.isArray(parsed.dogs) || !Array.isArray(parsed.contacts)) return base;
    return { ...base, ...parsed };
  } catch {
    return buildEmptyState();
  }
}

type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };

async function apiRequest<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    });
    const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: body?.error ?? `Request failed (${res.status}).`,
      };
    }
    return { ok: true, data: body as T };
  } catch {
    return { ok: false, status: 0, error: 'Network error: unable to reach server.' };
  }
}

async function apiJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  const result = await apiRequest<T>(url, init);
  return result.ok ? result.data : null;
}

interface CrmContextValue {
  state: CrmState;
  backendMode: 'd1' | 'local';
  loading: boolean;
  toast: ToastMessage | null;
  showToast: (kind: 'success' | 'error', text: string) => void;
  dismissToast: () => void;
  authUser: AuthUser | null;
  authChecked: boolean;
  login: (password: string, email?: string) => Promise<{ ok: boolean; user?: AuthUser; error?: string }>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    role: 'pet_parent' | 'volunteer';
    phone?: string;
    city?: string;
  }) => Promise<{ ok: boolean; user?: AuthUser; error?: string }>;
  updateAuthUser: (user: AuthUser) => void;
  logout: () => Promise<void>;
  refreshState: () => Promise<void>;
  addDog: (dog: Omit<CrmDog, 'id' | 'slug'>) => CrmDog;
  updateDog: (id: string, patch: Partial<CrmDog>) => void;
  moveDogStage: (id: string, stage: DogStage) => void;
  deleteDog: (id: string) => void;
  uploadDogPhoto: (dogId: string, file: File, setAsCover?: boolean) => Promise<void>;
  removeDogPhoto: (dogId: string, url: string) => Promise<void>;
  addContact: (
    contact: Omit<CrmContact, 'id' | 'createdAt' | 'notes'> & { initialNote?: string }
  ) => CrmContact;
  updateContact: (id: string, patch: Partial<CrmContact>) => void;
  deleteContact: (id: string) => void;
  addContactNote: (contactId: string, text: string) => void;
  addApplication: (app: Omit<CrmApplication, 'id' | 'submittedAt'>) => CrmApplication;
  updateApplication: (id: string, patch: Partial<CrmApplication>) => void;
  deleteApplication: (id: string) => void;
  setApplicationStatus: (id: string, status: ApplicationStatus) => void;
  approveApplication: (id: string) => void;
  addDonation: (donation: Omit<CrmDonation, 'id' | 'date'> & { date?: string }) => CrmDonation;
  updateDonationStewardship: (id: string, status: StewardshipStatus, receiptSent?: boolean) => void;
  addExpense: (expense: Omit<CrmExpense, 'id'>) => void;
  updateExpense: (id: string, patch: Partial<CrmExpense>) => void;
  deleteExpense: (id: string) => void;
  addTask: (task: Omit<CrmTask, 'id'>) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
  addMessage: (msg: Omit<CrmMessage, 'id' | 'date' | 'status'>) => void;
  resolveMessage: (id: string, answer?: string) => void;
  exportJson: () => string;
  importJson: (jsonText: string) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const CrmContext = createContext<CrmContextValue | null>(null);

export function CrmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CrmState>(() => loadFallbackState());
  const stateRef = useRef<CrmState>(state);
  stateRef.current = state;
  const [backendMode, setBackendMode] = useState<'d1' | 'local'>('local');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: uid('toast'), kind, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  function runOptimistic(
    updater: (prev: CrmState) => CrmState,
    url: string,
    init: RequestInit,
    errorPrefix: string
  ) {
    const snapshot = stateRef.current;
    setState((prev) => {
      const next = updater(prev);
      stateRef.current = next;
      return next;
    });
    void apiRequest(url, init).then((res) => {
      if (!res.ok && backendMode !== 'local') {
        setState(snapshot);
        stateRef.current = snapshot;
        showToast('error', `${errorPrefix}: ${res.error}`);
      }
    });
  }

  async function hydrateAuthenticatedState() {
    setLoading(true);
    try {
      const remote = await apiJson<CrmState>('/api/crm/state');
      if (remote) {
        setState(remote);
        setBackendMode('d1');
      }
    } finally {
      setLoading(false);
    }
  }

  // Hydrate auth session and public dogs in parallel (no redundant /api/health hop)
  useEffect(() => {
    let active = true;
    (async () => {
      const [meRes, dogsRes] = await Promise.all([
        apiRequest<{ authenticated: boolean; user: AuthUser | null }>('/api/auth/me'),
        apiRequest<CrmDog[]>('/api/public/dogs'),
      ]);
      if (!active) return;

      const d1Reachable = meRes.ok || dogsRes.ok;
      if (!d1Reachable) {
        // Offline / static-only fallback: lazy-load demo seed data
        const { buildSeedState } = await import('./seedData');
        if (active) {
          setState((prev) => (prev.contacts.length > 0 ? prev : buildSeedState()));
          setAuthChecked(true);
        }
        return;
      }
      setBackendMode('d1');

      const me = meRes.ok ? meRes.data : null;
      const publicDogs = dogsRes.ok ? dogsRes.data : null;

      if (me?.authenticated && me.user) {
        setAuthUser(me.user);
        if (isStaffRole(me.user.role as UserRole)) {
          const remote = await apiJson<CrmState>('/api/crm/state');
          if (remote && active) {
            setState(remote);
          }
        } else if (publicDogs) {
          setState((prev) => ({
            ...prev,
            dogs: [
              ...publicDogs,
              ...prev.dogs.filter((d) => !d.showOnWebsite && !publicDogs.some((pd) => pd.id === d.id)),
            ],
          }));
        }
      } else {
        setAuthUser(null);
        if (publicDogs) {
          setState((prev) => ({
            ...prev,
            dogs: [
              ...publicDogs,
              ...prev.dogs.filter((d) => !d.showOnWebsite && !publicDogs.some((pd) => pd.id === d.id)),
            ],
          }));
        }
      }
      if (active) setAuthChecked(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Only persist CRM fallback state to localStorage when offline (never thrash in D1 mode)
  const mountedRef = useRef(false);
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    if (backendMode === 'd1') return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore storage quota errors
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [state, backendMode]);

  function pushActivity(prev: CrmState, kind: ActivityEntry['kind'], text: string): ActivityEntry[] {
    return [
      { id: uid('act'), timestamp: new Date().toISOString(), kind, text },
      ...prev.activities,
    ].slice(0, 60);
  }

  const value: CrmContextValue = {
    state,
    backendMode,
    loading,
    toast,
    showToast,
    dismissToast,
    authUser,
    authChecked,
    async login(password, email) {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password, email }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          user?: AuthUser;
          error?: string;
        };
        if (!res.ok || !data.user) {
          return { ok: false, error: data.error ?? 'Invalid staff password.' };
        }
        setAuthUser(data.user);
        if (isStaffRole(data.user.role)) {
          await hydrateAuthenticatedState();
        }
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Unable to reach server. Please try again.' };
      }
    },
    async register(input) {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          user?: AuthUser;
          error?: string;
        };
        if (!res.ok || !data.user) {
          return { ok: false, error: data.error ?? 'Could not create account.' };
        }
        setAuthUser(data.user);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'Unable to reach server. Please try again.' };
      }
    },
    updateAuthUser(user) {
      setAuthUser(user);
    },
    async logout() {
      await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
      setAuthUser(null);
    },
    async refreshState() {
      await hydrateAuthenticatedState();
    },
    addDog(input) {
      const id = uid('dog');
      const slug =
        `${input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || id}-${Math.random().toString(36).slice(2, 5)}`;
      const dog: CrmDog = { ...input, id, slug };
      runOptimistic(
        (prev) => ({
          ...prev,
          dogs: [dog, ...prev.dogs],
          activities: pushActivity(prev, 'dog', `Added rescue dog ${dog.name} (${dog.stage}).`),
        }),
        '/api/crm/dogs',
        { method: 'POST', body: JSON.stringify(dog) },
        'Could not save dog'
      );
      return dog;
    },
    updateDog(id, patch) {
      runOptimistic(
        (prev) => {
          const target = prev.dogs.find((d) => d.id === id);
          if (!target) return prev;
          return {
            ...prev,
            dogs: prev.dogs.map((d) => (d.id === id ? { ...d, ...patch } : d)),
            activities: pushActivity(prev, 'dog', `Updated profile for ${patch.name ?? target.name}.`),
          };
        },
        `/api/crm/dogs/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify(patch) },
        'Could not update dog'
      );
    },
    moveDogStage(id, stage) {
      runOptimistic(
        (prev) => {
          const target = prev.dogs.find((d) => d.id === id);
          if (!target || target.stage === stage) return prev;
          return {
            ...prev,
            dogs: prev.dogs.map((d) =>
              d.id === id
                ? { ...d, stage, showOnWebsite: stage === 'Adopted' ? false : d.showOnWebsite }
                : d
            ),
            activities: pushActivity(prev, 'dog', `Moved ${target.name} from ${target.stage} to ${stage}.`),
          };
        },
        `/api/crm/dogs/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify({ stage }) },
        'Could not move dog stage'
      );
    },
    deleteDog(id) {
      runOptimistic(
        (prev) => {
          const target = prev.dogs.find((d) => d.id === id);
          return {
            ...prev,
            dogs: prev.dogs.filter((d) => d.id !== id),
            activities: target
              ? pushActivity(prev, 'dog', `Removed dog record ${target.name}.`)
              : prev.activities,
          };
        },
        `/api/crm/dogs/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
        'Could not delete dog'
      );
    },
    async uploadDogPhoto(dogId, file, setAsCover) {
      const optimized = await resizeImageToWebp(file);
      const form = new FormData();
      form.append('photo', optimized);
      const query = setAsCover ? '?cover=1' : '';
      try {
        const res = await fetch(`/api/crm/dogs/${encodeURIComponent(dogId)}/photos${query}`, {
          method: 'POST',
          body: form,
        });
        const body = (await res.json().catch(() => null)) as (CrmDog & { error?: string }) | null;
        if (!res.ok || !body) {
          showToast('error', body?.error ?? 'Could not upload photo.');
          return;
        }
        setState((prev) => ({
          ...prev,
          dogs: prev.dogs.map((d) => (d.id === dogId ? body : d)),
        }));
        showToast(
          'success',
          optimized.type === 'image/webp'
            ? 'Photo optimized as WebP and saved to R2.'
            : 'Photo uploaded to Cloudflare R2.'
        );
      } catch {
        showToast('error', 'Network error uploading photo.');
      }
    },
    async removeDogPhoto(dogId, url) {
      const res = await apiRequest<CrmDog>(`/api/crm/dogs/${encodeURIComponent(dogId)}/photos`, {
        method: 'DELETE',
        body: JSON.stringify({ url }),
      });
      if (!res.ok) {
        showToast('error', `Could not remove photo: ${res.error}`);
        return;
      }
      setState((prev) => ({
        ...prev,
        dogs: prev.dogs.map((d) => (d.id === dogId ? res.data : d)),
      }));
    },
    addContact({ initialNote, ...input }) {
      const id = uid('cnt');
      const createdAt = todayIso();
      const contact: CrmContact = {
        ...input,
        id,
        createdAt,
        notes: initialNote ? [{ id: uid('n'), date: createdAt, text: initialNote }] : [],
      };
      runOptimistic(
        (prev) => ({
          ...prev,
          contacts: [contact, ...prev.contacts],
          activities: pushActivity(
            prev,
            'contact',
            `Added contact ${contact.firstName} ${contact.lastName} (${contact.roles.join(', ')}).`
          ),
        }),
        '/api/crm/contacts',
        { method: 'POST', body: JSON.stringify({ ...input, id, initialNote }) },
        'Could not save contact'
      );
      return contact;
    },
    updateContact(id, patch) {
      runOptimistic(
        (prev) => ({
          ...prev,
          contacts: prev.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)),
          activities: pushActivity(prev, 'contact', `Updated contact record.`),
        }),
        `/api/crm/contacts/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify(patch) },
        'Could not update contact'
      );
    },
    deleteContact(id) {
      runOptimistic(
        (prev) => {
          const target = prev.contacts.find((c) => c.id === id);
          return {
            ...prev,
            contacts: prev.contacts.filter((c) => c.id !== id),
            activities: target
              ? pushActivity(prev, 'contact', `Removed contact ${target.firstName} ${target.lastName}.`)
              : prev.activities,
          };
        },
        `/api/crm/contacts/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
        'Could not delete contact'
      );
    },
    addContactNote(contactId, text) {
      const clean = text.trim();
      if (!clean) return;
      runOptimistic(
        (prev) => ({
          ...prev,
          contacts: prev.contacts.map((c) =>
            c.id === contactId
              ? { ...c, notes: [{ id: uid('n'), date: todayIso(), text: clean }, ...c.notes] }
              : c
          ),
          activities: pushActivity(prev, 'contact', `Added case note: "${clean.slice(0, 60)}"`),
        }),
        `/api/crm/contacts/${encodeURIComponent(contactId)}/notes`,
        { method: 'POST', body: JSON.stringify({ text: clean }) },
        'Could not save note'
      );
    },
    addApplication(input) {
      const id = uid('app');
      const app: CrmApplication = { ...input, id, submittedAt: todayIso() };
      runOptimistic(
        (prev) => ({
          ...prev,
          applications: [app, ...prev.applications],
          activities: pushActivity(
            prev,
            'application',
            `New ${app.type} submission from ${app.applicantName}${app.dogName ? ` (${app.dogName})` : ''}.`
          ),
        }),
        isStaffRole(authUser?.role) ? '/api/crm/applications' : '/api/public/applications',
        { method: 'POST', body: JSON.stringify(app) },
        'Could not submit application'
      );
      return app;
    },
    updateApplication(id, patch) {
      runOptimistic(
        (prev) => ({
          ...prev,
          applications: prev.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        }),
        `/api/crm/applications/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify(patch) },
        'Could not update application'
      );
    },
    deleteApplication(id) {
      runOptimistic(
        (prev) => ({
          ...prev,
          applications: prev.applications.filter((a) => a.id !== id),
        }),
        `/api/crm/applications/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
        'Could not delete application'
      );
    },
    setApplicationStatus(id, status) {
      runOptimistic(
        (prev) => {
          const target = prev.applications.find((a) => a.id === id);
          if (!target) return prev;
          return {
            ...prev,
            applications: prev.applications.map((a) => (a.id === id ? { ...a, status } : a)),
            activities: pushActivity(prev, 'application', `${target.applicantName} (${target.type}) → ${status}.`),
          };
        },
        `/api/crm/applications/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify({ status }) },
        'Could not update status'
      );
    },
    approveApplication(id) {
      runOptimistic(
        (prev) => {
          const app = prev.applications.find((a) => a.id === id);
          if (!app) return prev;
          const [firstName, ...rest] = app.applicantName.trim().split(' ');
          const lastName = rest.join(' ') || 'Applicant';
          const role: ContactRole =
            app.type === 'Adoption'
              ? 'Adopter'
              : app.type === 'Foster'
              ? 'Foster'
              : app.type === 'Volunteer'
              ? 'Volunteer'
              : app.type === 'P.A.S.S.'
              ? 'PASS Family'
              : 'STAY Family';
          const existing = prev.contacts.find(
            (c) => c.email.toLowerCase() === app.email.toLowerCase()
          );
          const contacts = existing
            ? prev.contacts.map((c) =>
                c.id === existing.id && !c.roles.includes(role)
                  ? { ...c, roles: [...c.roles, role] }
                  : c
              )
            : [
                {
                  id: uid('cnt'),
                  firstName: firstName || app.applicantName,
                  lastName,
                  email: app.email,
                  phone: app.phone,
                  city: app.city || 'Los Angeles, CA',
                  roles: [role],
                  housing: app.housing ?? 'Unknown',
                  landlordConsent: Boolean(app.landlordConsent),
                  ageVerified21: true,
                  ageVerified25: app.type === 'Foster',
                  backgroundCheck: false,
                  notes: [{ id: uid('n'), date: todayIso(), text: `Approved ${app.type} application.` }],
                  createdAt: todayIso(),
                } as CrmContact,
                ...prev.contacts,
              ];
          return {
            ...prev,
            contacts,
            applications: prev.applications.map((a) =>
              a.id === id ? { ...a, status: 'Approved' } : a
            ),
            activities: pushActivity(
              prev,
              'application',
              `Approved ${app.type} application for ${app.applicantName} and synced Contact.`
            ),
          };
        },
        `/api/crm/applications/${encodeURIComponent(id)}/approve`,
        { method: 'POST' },
        'Could not approve application'
      );
    },
    addDonation(input) {
      const id = uid('don');
      const donation: CrmDonation = { ...input, id, date: input.date || todayIso() };
      runOptimistic(
        (prev) => ({
          ...prev,
          donations: [donation, ...prev.donations],
          activities: pushActivity(
            prev,
            'donation',
            `Logged $${donation.amount.toFixed(0)} ${donation.frequency} gift from ${donation.donorName} (${donation.method}).`
          ),
        }),
        isStaffRole(authUser?.role) ? '/api/crm/donations' : '/api/public/donations',
        { method: 'POST', body: JSON.stringify(donation) },
        'Could not save donation'
      );
      return donation;
    },
    updateDonationStewardship(id, stewardshipStatus, receiptSent) {
      runOptimistic(
        (prev) => {
          const target = prev.donations.find((d) => d.id === id);
          if (!target) return prev;
          return {
            ...prev,
            donations: prev.donations.map((d) =>
              d.id === id
                ? { ...d, stewardshipStatus, taxReceiptSent: receiptSent ?? d.taxReceiptSent }
                : d
            ),
            activities: pushActivity(
              prev,
              'donation',
              `Stewardship for ${target.donorName} ($${target.amount}) → ${stewardshipStatus}.`
            ),
          };
        },
        `/api/crm/donations/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify({ stewardshipStatus, taxReceiptSent: receiptSent }) },
        'Could not update donation'
      );
    },
    addExpense(input) {
      const id = uid('exp');
      const expense: CrmExpense = { ...input, id };
      runOptimistic(
        (prev) => ({
          ...prev,
          expenses: [expense, ...prev.expenses],
          activities: pushActivity(
            prev,
            'expense',
            `Logged $${expense.amount.toFixed(2)} ${expense.category} expense for ${expense.dogName}.`
          ),
        }),
        '/api/crm/expenses',
        { method: 'POST', body: JSON.stringify(expense) },
        'Could not save expense'
      );
    },
    updateExpense(id, patch) {
      runOptimistic(
        (prev) => ({
          ...prev,
          expenses: prev.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        }),
        `/api/crm/expenses/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify(patch) },
        'Could not update expense'
      );
    },
    deleteExpense(id) {
      runOptimistic(
        (prev) => ({
          ...prev,
          expenses: prev.expenses.filter((e) => e.id !== id),
        }),
        `/api/crm/expenses/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
        'Could not delete expense'
      );
    },
    addTask(input) {
      const id = uid('tsk');
      const task: CrmTask = { ...input, id };
      runOptimistic(
        (prev) => ({
          ...prev,
          tasks: [task, ...prev.tasks],
          activities: pushActivity(prev, 'task', `Created task: ${task.title}.`),
        }),
        '/api/crm/tasks',
        { method: 'POST', body: JSON.stringify(task) },
        'Could not save task'
      );
    },
    setTaskStatus(id, status) {
      runOptimistic(
        (prev) => {
          const target = prev.tasks.find((t) => t.id === id);
          if (!target) return prev;
          return {
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
            activities: pushActivity(prev, 'task', `Task "${target.title}" → ${status}.`),
          };
        },
        `/api/crm/tasks/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify({ status }) },
        'Could not update task'
      );
    },
    deleteTask(id) {
      runOptimistic(
        (prev) => ({
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== id),
        }),
        `/api/crm/tasks/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
        'Could not delete task'
      );
    },
    addMessage(input) {
      const id = uid('msg');
      const msg: CrmMessage = { ...input, id, date: todayIso(), status: 'Open' };
      runOptimistic(
        (prev) => ({
          ...prev,
          messages: [msg, ...prev.messages],
          activities: pushActivity(prev, 'inbox', `New ${msg.source} entry from ${msg.name}.`),
        }),
        isStaffRole(authUser?.role) ? '/api/crm/messages' : '/api/public/messages',
        { method: 'POST', body: JSON.stringify(msg) },
        'Could not submit message'
      );
    },
    resolveMessage(id, answer) {
      runOptimistic(
        (prev) => {
          const target = prev.messages.find((m) => m.id === id);
          if (!target) return prev;
          return {
            ...prev,
            messages: prev.messages.map((m) =>
              m.id === id ? { ...m, status: 'Resolved', answer: answer ?? m.answer } : m
            ),
            activities: pushActivity(prev, 'inbox', `Resolved ${target.source} from ${target.name}.`),
          };
        },
        `/api/crm/messages/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify({ status: 'Resolved', answer }) },
        'Could not resolve message'
      );
    },
    exportJson() {
      return JSON.stringify(state, null, 2);
    },
    importJson(jsonText) {
      try {
        const parsed = JSON.parse(jsonText) as Partial<CrmState>;
        if (!Array.isArray(parsed.dogs) || !Array.isArray(parsed.contacts)) {
          return { ok: false, error: 'Invalid backup file: missing dogs or contacts arrays.' };
        }
        const merged = { ...buildEmptyState(), ...parsed };
        setState(merged);
        void apiJson('/api/crm/import', { method: 'POST', body: JSON.stringify(merged) });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },
    resetDemoData() {
      void import('./seedData').then(({ buildSeedState }) => {
        const fresh = buildSeedState();
        setState(fresh);
        if (backendMode !== 'd1') {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        }
      });
      void apiJson('/api/crm/reset', { method: 'POST' });
    },
  };

  return (
    <CrmContext.Provider value={value}>
      {children}
      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </CrmContext.Provider>
  );
}

export function useCrm(): CrmContextValue {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used within a CrmProvider');
  return ctx;
}

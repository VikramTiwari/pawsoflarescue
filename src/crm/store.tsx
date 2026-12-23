import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { buildSeedState } from './seedData';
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

function loadFallbackState(): CrmState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildSeedState();
    const parsed = JSON.parse(raw) as Partial<CrmState>;
    const seed = buildSeedState();
    if (!Array.isArray(parsed.dogs) || !Array.isArray(parsed.contacts)) return seed;
    return { ...seed, ...parsed };
  } catch {
    return buildSeedState();
  }
}

async function apiJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

interface AuthUser {
  email: string;
  role: string;
}

interface CrmContextValue {
  state: CrmState;
  backendMode: 'postgres' | 'pglite' | 'local';
  authUser: AuthUser | null;
  authChecked: boolean;
  login: (password: string, email?: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshState: () => Promise<void>;
  addDog: (dog: Omit<CrmDog, 'id' | 'slug'>) => CrmDog;
  updateDog: (id: string, patch: Partial<CrmDog>) => void;
  moveDogStage: (id: string, stage: DogStage) => void;
  deleteDog: (id: string) => void;
  addContact: (
    contact: Omit<CrmContact, 'id' | 'createdAt' | 'notes'> & { initialNote?: string }
  ) => CrmContact;
  addContactNote: (contactId: string, text: string) => void;
  addApplication: (app: Omit<CrmApplication, 'id' | 'submittedAt'>) => CrmApplication;
  updateApplication: (id: string, patch: Partial<CrmApplication>) => void;
  setApplicationStatus: (id: string, status: ApplicationStatus) => void;
  approveApplication: (id: string) => void;
  addDonation: (donation: Omit<CrmDonation, 'id' | 'date'> & { date?: string }) => CrmDonation;
  updateDonationStewardship: (id: string, status: StewardshipStatus, receiptSent?: boolean) => void;
  addExpense: (expense: Omit<CrmExpense, 'id'>) => void;
  addTask: (task: Omit<CrmTask, 'id'>) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  addMessage: (msg: Omit<CrmMessage, 'id' | 'date' | 'status'>) => void;
  resolveMessage: (id: string, answer?: string) => void;
  exportJson: () => string;
  importJson: (jsonText: string) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const CrmContext = createContext<CrmContextValue | null>(null);

export function CrmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CrmState>(() => loadFallbackState());
  const [backendMode, setBackendMode] = useState<'postgres' | 'pglite' | 'local'>('local');
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  async function hydrateAuthenticatedState() {
    const health = await apiJson<{ ok: boolean; db: 'postgres' | 'pglite' }>('/api/health');
    if (!health?.ok) return;
    const remote = await apiJson<CrmState>('/api/crm/state');
    if (remote) {
      setState(remote);
      setBackendMode(health.db);
    }
  }

  // Hydrate public dogs for all visitors + CRM state if staff session is active
  useEffect(() => {
    let active = true;
    (async () => {
      const health = await apiJson<{ ok: boolean; db: 'postgres' | 'pglite' }>('/api/health');
      if (!active) return;
      if (!health?.ok) {
        setAuthChecked(true);
        return;
      }

      const me = await apiJson<{ authenticated: boolean; user: AuthUser | null }>('/api/auth/me');
      if (!active) return;

      if (me?.authenticated && me.user) {
        setAuthUser(me.user);
        const remote = await apiJson<CrmState>('/api/crm/state');
        if (remote && active) {
          setState(remote);
          setBackendMode(health.db);
        }
      } else {
        setAuthUser(null);
        const publicDogs = await apiJson<CrmDog[]>('/api/public/dogs');
        if (publicDogs && active) {
          setState((prev) => ({
            ...prev,
            dogs: [
              ...publicDogs,
              ...prev.dogs.filter((d) => !d.showOnWebsite && !publicDogs.some((pd) => pd.id === d.id)),
            ],
          }));
          setBackendMode(health.db);
        }
      }
      if (active) setAuthChecked(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  function pushActivity(prev: CrmState, kind: ActivityEntry['kind'], text: string): ActivityEntry[] {
    return [
      { id: uid('act'), timestamp: new Date().toISOString(), kind, text },
      ...prev.activities,
    ].slice(0, 60);
  }

  const value: CrmContextValue = {
    state,
    backendMode,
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
        await hydrateAuthenticatedState();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to reach server. Please try again.' };
      }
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
      setState((prev) => ({
        ...prev,
        dogs: [dog, ...prev.dogs],
        activities: pushActivity(prev, 'dog', `Added rescue dog ${dog.name} (${dog.stage}).`),
      }));
      void apiJson('/api/crm/dogs', { method: 'POST', body: JSON.stringify(dog) });
      return dog;
    },
    updateDog(id, patch) {
      setState((prev) => {
        const target = prev.dogs.find((d) => d.id === id);
        if (!target) return prev;
        return {
          ...prev,
          dogs: prev.dogs.map((d) => (d.id === id ? { ...d, ...patch } : d)),
          activities: pushActivity(prev, 'dog', `Updated profile for ${patch.name ?? target.name}.`),
        };
      });
      void apiJson(`/api/crm/dogs/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    },
    moveDogStage(id, stage) {
      setState((prev) => {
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
      });
      void apiJson(`/api/crm/dogs/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ stage }),
      });
    },
    deleteDog(id) {
      setState((prev) => {
        const target = prev.dogs.find((d) => d.id === id);
        return {
          ...prev,
          dogs: prev.dogs.filter((d) => d.id !== id),
          activities: target
            ? pushActivity(prev, 'dog', `Removed dog record ${target.name}.`)
            : prev.activities,
        };
      });
      void apiJson(`/api/crm/dogs/${encodeURIComponent(id)}`, { method: 'DELETE' });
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
      setState((prev) => ({
        ...prev,
        contacts: [contact, ...prev.contacts],
        activities: pushActivity(
          prev,
          'contact',
          `Added contact ${contact.firstName} ${contact.lastName} (${contact.roles.join(', ')}).`
        ),
      }));
      void apiJson('/api/crm/contacts', {
        method: 'POST',
        body: JSON.stringify({ ...input, id, initialNote }),
      });
      return contact;
    },
    addContactNote(contactId, text) {
      const clean = text.trim();
      if (!clean) return;
      setState((prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) =>
          c.id === contactId
            ? { ...c, notes: [{ id: uid('n'), date: todayIso(), text: clean }, ...c.notes] }
            : c
        ),
        activities: pushActivity(prev, 'contact', `Added case note: "${clean.slice(0, 60)}"`),
      }));
      void apiJson(`/api/crm/contacts/${encodeURIComponent(contactId)}/notes`, {
        method: 'POST',
        body: JSON.stringify({ text: clean }),
      });
    },
    addApplication(input) {
      const id = uid('app');
      const app: CrmApplication = { ...input, id, submittedAt: todayIso() };
      setState((prev) => ({
        ...prev,
        applications: [app, ...prev.applications],
        activities: pushActivity(
          prev,
          'application',
          `New ${app.type} submission from ${app.applicantName}${app.dogName ? ` (${app.dogName})` : ''}.`
        ),
      }));
      void apiJson(authUser ? '/api/crm/applications' : '/api/public/applications', {
        method: 'POST',
        body: JSON.stringify(app),
      });
      return app;
    },
    updateApplication(id, patch) {
      setState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
      void apiJson(`/api/crm/applications/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    },
    setApplicationStatus(id, status) {
      setState((prev) => {
        const target = prev.applications.find((a) => a.id === id);
        if (!target) return prev;
        return {
          ...prev,
          applications: prev.applications.map((a) => (a.id === id ? { ...a, status } : a)),
          activities: pushActivity(prev, 'application', `${target.applicantName} (${target.type}) → ${status}.`),
        };
      });
      void apiJson(`/api/crm/applications/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
    approveApplication(id) {
      setState((prev) => {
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
      });
      void apiJson(`/api/crm/applications/${encodeURIComponent(id)}/approve`, { method: 'POST' });
    },
    addDonation(input) {
      const id = uid('don');
      const donation: CrmDonation = { ...input, id, date: input.date || todayIso() };
      setState((prev) => ({
        ...prev,
        donations: [donation, ...prev.donations],
        activities: pushActivity(
          prev,
          'donation',
          `Logged $${donation.amount.toFixed(0)} ${donation.frequency} gift from ${donation.donorName} (${donation.method}).`
        ),
      }));
      void apiJson(authUser ? '/api/crm/donations' : '/api/public/donations', {
        method: 'POST',
        body: JSON.stringify(donation),
      });
      return donation;
    },
    updateDonationStewardship(id, stewardshipStatus, receiptSent) {
      setState((prev) => {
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
      });
      void apiJson(`/api/crm/donations/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ stewardshipStatus, taxReceiptSent: receiptSent }),
      });
    },
    addExpense(input) {
      const id = uid('exp');
      const expense: CrmExpense = { ...input, id };
      setState((prev) => ({
        ...prev,
        expenses: [expense, ...prev.expenses],
        activities: pushActivity(
          prev,
          'expense',
          `Logged $${expense.amount.toFixed(2)} ${expense.category} expense for ${expense.dogName}.`
        ),
      }));
      void apiJson('/api/crm/expenses', { method: 'POST', body: JSON.stringify(expense) });
    },
    addTask(input) {
      const id = uid('tsk');
      const task: CrmTask = { ...input, id };
      setState((prev) => ({
        ...prev,
        tasks: [task, ...prev.tasks],
        activities: pushActivity(prev, 'task', `Created task: ${task.title}.`),
      }));
      void apiJson('/api/crm/tasks', { method: 'POST', body: JSON.stringify(task) });
    },
    setTaskStatus(id, status) {
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === id);
        if (!target) return prev;
        return {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
          activities: pushActivity(prev, 'task', `Task "${target.title}" → ${status}.`),
        };
      });
      void apiJson(`/api/crm/tasks/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
    addMessage(input) {
      const id = uid('msg');
      const msg: CrmMessage = { ...input, id, date: todayIso(), status: 'Open' };
      setState((prev) => ({
        ...prev,
        messages: [msg, ...prev.messages],
        activities: pushActivity(prev, 'inbox', `New ${msg.source} entry from ${msg.name}.`),
      }));
      void apiJson(authUser ? '/api/crm/messages' : '/api/public/messages', {
        method: 'POST',
        body: JSON.stringify(msg),
      });
    },
    resolveMessage(id, answer) {
      setState((prev) => {
        const target = prev.messages.find((m) => m.id === id);
        if (!target) return prev;
        return {
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === id ? { ...m, status: 'Resolved', answer: answer ?? m.answer } : m
          ),
          activities: pushActivity(prev, 'inbox', `Resolved ${target.source} from ${target.name}.`),
        };
      });
      void apiJson(`/api/crm/messages/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Resolved', answer }),
      });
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
        const merged = { ...buildSeedState(), ...parsed };
        setState(merged);
        void apiJson('/api/crm/import', { method: 'POST', body: JSON.stringify(merged) });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },
    resetDemoData() {
      const fresh = buildSeedState();
      setState(fresh);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      void apiJson('/api/crm/reset', { method: 'POST' });
    },
  };

  return <CrmContext.Provider value={value}>{children}</CrmContext.Provider>;
}

export function useCrm(): CrmContextValue {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used within a CrmProvider');
  return ctx;
}

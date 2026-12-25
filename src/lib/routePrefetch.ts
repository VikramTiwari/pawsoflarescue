const prefetched = new Set<string>();

const ROUTE_LOADERS: Record<string, () => Promise<unknown>> = {
  '/stay': () => import('../pages/StayPage'),
  '/stay-request': () => import('../pages/NativeFormPages'),
  '/adoptabledogs': () => import('../pages/AdoptableDogsPage'),
  '/learn-about-adoption': () => import('../pages/LearnAboutAdoptionPage'),
  '/adopt': () => import('../pages/AdoptApplicationPage'),
  '/foster': () => import('../pages/FosterPage'),
  '/foster-application': () => import('../pages/FosterApplicationPage'),
  '/foster-success-stories': () => import('../pages/FosterStoriesPage'),
  '/volunteer': () => import('../pages/VolunteerPage'),
  '/volunteerjobs': () => import('../pages/VolunteerJobsPage'),
  '/volunteercalendar': () => import('../pages/VolunteerCalendarPage'),
  '/virtuallyvolunteer': () => import('../pages/VirtuallyVolunteerPage'),
  '/resources': () => import('../pages/ResourcesPage'),
  '/rehomingyourdog': () => import('../pages/RehomingPage'),
  '/faq-askgizmo': () => import('../pages/FaqAskGizmoPage'),
  '/apply': () => import('../pages/ApplyPage'),
  '/donate': () => import('../pages/DonatePage'),
  '/contact': () => import('../pages/ContactPage'),
  '/login': () => import('../portal/LoginPage'),
  '/portal': () => import('../portal/PortalLayout'),
};

export function prefetchRoute(path: string): void {
  const base = path.split('#')[0].split('?')[0];
  if (prefetched.has(base)) return;
  const loader = ROUTE_LOADERS[base];
  if (!loader) return;
  prefetched.add(base);
  void loader().catch(() => {
    prefetched.delete(base);
  });
}

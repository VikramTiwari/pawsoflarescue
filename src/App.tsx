import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { CrmProvider } from './crm/store';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';

// Lazy-loaded CRM workspace (keeps CRM code out of initial public bundle)
const CrmLayout = lazy(() => import('./crm/CrmLayout').then((m) => ({ default: m.CrmLayout })));
const CrmDashboardPage = lazy(() =>
  import('./crm/CrmDashboardPage').then((m) => ({ default: m.CrmDashboardPage }))
);
const CrmDogsPage = lazy(() => import('./crm/CrmDogsPage').then((m) => ({ default: m.CrmDogsPage })));
const CrmDogDetailPage = lazy(() =>
  import('./crm/CrmDogDetailPage').then((m) => ({ default: m.CrmDogDetailPage }))
);
const CrmContactsPage = lazy(() =>
  import('./crm/CrmContactsPage').then((m) => ({ default: m.CrmContactsPage }))
);
const CrmApplicationsPage = lazy(() =>
  import('./crm/CrmApplicationsPage').then((m) => ({ default: m.CrmApplicationsPage }))
);
const CrmDonationsPage = lazy(() =>
  import('./crm/CrmDonationsPage').then((m) => ({ default: m.CrmDonationsPage }))
);
const CrmExpensesPage = lazy(() =>
  import('./crm/CrmExpensesPage').then((m) => ({ default: m.CrmExpensesPage }))
);
const CrmTasksPage = lazy(() => import('./crm/CrmTasksPage').then((m) => ({ default: m.CrmTasksPage })));
const CrmInboxPage = lazy(() => import('./crm/CrmInboxPage').then((m) => ({ default: m.CrmInboxPage })));
const CrmSettingsPage = lazy(() =>
  import('./crm/CrmSettingsPage').then((m) => ({ default: m.CrmSettingsPage }))
);
const CrmTeamPage = lazy(() =>
  import('./crm/CrmTeamPage').then((m) => ({ default: m.CrmTeamPage }))
);

// Lazy-loaded multi-role Member Portal & Guided Workflows
const LoginPage = lazy(() =>
  import('./portal/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const PortalLayout = lazy(() =>
  import('./portal/PortalLayout').then((m) => ({ default: m.PortalLayout }))
);
const PortalDashboardPage = lazy(() =>
  import('./portal/PortalDashboardPage').then((m) => ({ default: m.PortalDashboardPage }))
);
const WorkflowsPage = lazy(() =>
  import('./portal/WorkflowsPage').then((m) => ({ default: m.WorkflowsPage }))
);
const TeamChatPage = lazy(() =>
  import('./portal/TeamChatPage').then((m) => ({ default: m.TeamChatPage }))
);

// Lazy-loaded public routes (keeps initial homepage bundle tiny, especially posts.ts)
const StayPage = lazy(() => import('./pages/StayPage').then((m) => ({ default: m.StayPage })));
const AdoptableDogsPage = lazy(() =>
  import('./pages/AdoptableDogsPage').then((m) => ({ default: m.AdoptableDogsPage }))
);
const DogDetailPage = lazy(() =>
  import('./pages/DogDetailPage').then((m) => ({ default: m.DogDetailPage }))
);
const LearnAboutAdoptionPage = lazy(() =>
  import('./pages/LearnAboutAdoptionPage').then((m) => ({ default: m.LearnAboutAdoptionPage }))
);
const AdoptApplicationPage = lazy(() =>
  import('./pages/AdoptApplicationPage').then((m) => ({ default: m.AdoptApplicationPage }))
);
const FosterPage = lazy(() => import('./pages/FosterPage').then((m) => ({ default: m.FosterPage })));
const FosterApplicationPage = lazy(() =>
  import('./pages/FosterApplicationPage').then((m) => ({ default: m.FosterApplicationPage }))
);
const StayRequestPage = lazy(() =>
  import('./pages/NativeFormPages').then((m) => ({ default: m.StayRequestPage }))
);
const RehomingApplicationPage = lazy(() =>
  import('./pages/NativeFormPages').then((m) => ({ default: m.RehomingApplicationPage }))
);
const VolunteerSignUpPage = lazy(() =>
  import('./pages/NativeFormPages').then((m) => ({ default: m.VolunteerSignUpPage }))
);
const FosterInquiryPage = lazy(() =>
  import('./pages/NativeFormPages').then((m) => ({ default: m.FosterInquiryPage }))
);
const FosterStoriesPage = lazy(() =>
  import('./pages/FosterStoriesPage').then((m) => ({ default: m.FosterStoriesPage }))
);
const VolunteerPage = lazy(() =>
  import('./pages/VolunteerPage').then((m) => ({ default: m.VolunteerPage }))
);
const VolunteerJobsPage = lazy(() =>
  import('./pages/VolunteerJobsPage').then((m) => ({ default: m.VolunteerJobsPage }))
);
const VolunteerJobDetailPage = lazy(() =>
  import('./pages/VolunteerJobDetailPage').then((m) => ({ default: m.VolunteerJobDetailPage }))
);
const VirtuallyVolunteerPage = lazy(() =>
  import('./pages/VirtuallyVolunteerPage').then((m) => ({ default: m.VirtuallyVolunteerPage }))
);
const VolunteerCalendarPage = lazy(() =>
  import('./pages/VolunteerCalendarPage').then((m) => ({ default: m.VolunteerCalendarPage }))
);
const ResourcesPage = lazy(() =>
  import('./pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage }))
);
const PostDetailPage = lazy(() =>
  import('./pages/PostDetailPage').then((m) => ({ default: m.PostDetailPage }))
);
const RehomingPage = lazy(() =>
  import('./pages/RehomingPage').then((m) => ({ default: m.RehomingPage }))
);
const FaqAskGizmoPage = lazy(() =>
  import('./pages/FaqAskGizmoPage').then((m) => ({ default: m.FaqAskGizmoPage }))
);
const ApplyPage = lazy(() => import('./pages/ApplyPage').then((m) => ({ default: m.ApplyPage })));
const DonatePage = lazy(() => import('./pages/DonatePage').then((m) => ({ default: m.DonatePage })));
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const MissionPage = lazy(() =>
  import('./pages/MissionPage').then((m) => ({ default: m.MissionPage }))
);
const SuccessStoriesPage = lazy(() =>
  import('./pages/SuccessStoriesPage').then((m) => ({ default: m.SuccessStoriesPage }))
);
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const BirthdayFundraiserPage = lazy(() =>
  import('./pages/BirthdayFundraiserPage').then((m) => ({ default: m.BirthdayFundraiserPage }))
);
const NewsletterSignupPage = lazy(() =>
  import('./pages/NewsletterSignupPage').then((m) => ({ default: m.NewsletterSignupPage }))
);
const ThankYouPage = lazy(() =>
  import('./pages/ThankYouPage').then((m) => ({ default: m.ThankYouPage }))
);
const AskGizmoPage = lazy(() =>
  import('./pages/ExtraPages').then((m) => ({ default: m.AskGizmoPage }))
);
const VolunteerThankYouPage = lazy(() =>
  import('./pages/ExtraPages').then((m) => ({ default: m.VolunteerThankYouPage }))
);
const CongratulationsPage = lazy(() =>
  import('./pages/ExtraPages').then((m) => ({ default: m.CongratulationsPage }))
);
const FeaturesPage = lazy(() =>
  import('./pages/ExtraPages').then((m) => ({ default: m.FeaturesPage }))
);
const FosterSignUpPage = lazy(() =>
  import('./pages/ExtraPages').then((m) => ({ default: m.FosterSignUpPage }))
);
const MuffinFacePage = lazy(() =>
  import('./pages/ExtraPages').then((m) => ({ default: m.MuffinFacePage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Paws of L.A. Rescue | Los Angeles',
  '/stay': 'STAY Program | Paws of L.A. Rescue',
  '/stay-request': 'STAY Support Request | Paws of L.A. Rescue',
  '/adoptabledogs': 'Adoptable Dogs | Paws of L.A. Rescue',
  '/learn-about-adoption': 'Adoption Process | Paws of L.A. Rescue',
  '/adopt': 'Adoption Application | Paws of L.A. Rescue',
  '/foster': 'Foster | Paws of L.A. Rescue',
  '/foster-application': 'Foster Application & Agreement | Paws of L.A. Rescue',
  '/foster-inquiry': 'Foster Inquiry | Paws of L.A. Rescue',
  '/foster-success-stories': 'Foster Stories | Paws of L.A. Rescue',
  '/volunteer': 'Volunteer | Paws of L.A. Rescue',
  '/volunteer-signup': 'Volunteer Sign Up | Paws of L.A. Rescue',
  '/volunteerjobs': 'Open Volunteer Roles | Paws of L.A. Rescue',
  '/virtuallyvolunteer': 'Virtually Volunteer | Paws of L.A. Rescue',
  '/volunteercalendar': 'Volunteer Calendar | Paws of L.A. Rescue',
  '/resources': 'Resources | Paws of L.A. Rescue',
  '/rehomingyourdog': 'Re-Homing Your Dog | Paws of L.A. Rescue',
  '/rehoming-application': 'P.A.S.S. Re-Homing Inquiry | Paws of L.A. Rescue',
  '/faq-askgizmo': 'FAQ / Ask Gizmo | Paws of L.A. Rescue',
  '/apply': 'Apply | Paws of L.A. Rescue',
  '/donate': 'Donate | Paws of L.A. Rescue',
  '/donatenew': 'Donate | Paws of L.A. Rescue',
  '/contact': 'Contact Us | Paws of L.A. Rescue',
  '/mission': 'Our Mission | Paws of L.A. Rescue',
  '/our-mission': 'Our Mission | Paws of L.A. Rescue',
  '/success-stories': 'Success Stories | Paws of L.A. Rescue',
  '/shop': 'Shop Merch | Paws of L.A. Rescue',
  '/birthdayfundraiser': 'Birthday Fundraiser | Paws of L.A. Rescue',
  '/newslettersignup': 'Newsletter Signup | Paws of L.A. Rescue',
  '/crm': 'Rescue CRM | Paws of L.A. Rescue',
  '/login': 'Account Login | Paws of L.A. Rescue',
  '/portal': 'Member Portal | Paws of L.A. Rescue',
  '/portal/workflows': 'Member Workflows | Paws of L.A. Rescue',
  '/portal/chat': 'Team Chat | Paws of L.A. Rescue',
  '/workflows': 'Guided Workflows | Paws of L.A. Rescue',
};

function RouteFallback() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center p-10 text-[#5a2d54] font-display text-[15px]">
      Loading…
    </div>
  );
}

function ScrollAndTitle() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const title = pathname.startsWith('/crm')
      ? 'Rescue CRM | Paws of L.A. Rescue'
      : ROUTE_TITLES[pathname] ?? 'Paws of L.A. Rescue | Los Angeles';
    document.title = title;
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function PublicLayout({ children }: { children: ReactNode }) {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1a1a1a]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#5a2d54] focus:text-white focus:px-4 focus:py-2 focus:rounded-full focus:font-display focus:text-[13px]"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<RouteFallback />}>{children}</Suspense>
      </main>
      <Footer />
      {showTop && (
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-5 right-5 z-20 hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#5a2d54] text-white shadow-lg hover:bg-[#452040] cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export default function App() {
  return (
    <CrmProvider>
      <ScrollAndTitle />
      <Routes>
        {/* Internal Rescue CRM */}
        <Route
          path="/crm"
          element={
            <Suspense fallback={<RouteFallback />}>
              <CrmLayout />
            </Suspense>
          }
        >
          <Route index element={<CrmDashboardPage />} />
          <Route path="dogs" element={<CrmDogsPage />} />
          <Route path="dogs/:id" element={<CrmDogDetailPage />} />
          <Route path="contacts" element={<CrmContactsPage />} />
          <Route path="applications" element={<CrmApplicationsPage />} />
          <Route path="donations" element={<CrmDonationsPage />} />
          <Route path="expenses" element={<CrmExpensesPage />} />
          <Route path="tasks" element={<CrmTasksPage />} />
          <Route path="workflows" element={<WorkflowsPage isCrmView />} />
          <Route path="chat" element={<TeamChatPage />} />
          <Route path="inbox" element={<CrmInboxPage />} />
          <Route path="team" element={<CrmTeamPage />} />
          <Route path="settings" element={<CrmSettingsPage />} />
        </Route>

        {/* Unified Multi-Role Login & Member Portal */}
        <Route
          path="/login"
          element={
            <Suspense fallback={<RouteFallback />}>
              <LoginPage />
            </Suspense>
          }
        />
        <Route
          path="/portal"
          element={
            <Suspense fallback={<RouteFallback />}>
              <PortalLayout />
            </Suspense>
          }
        >
          <Route index element={<PortalDashboardPage />} />
          <Route path="workflows" element={<WorkflowsPage isCrmView />} />
          <Route path="chat" element={<TeamChatPage />} />
        </Route>

        {/* Public Website */}
        <Route
          path="*"
          element={
            <PublicLayout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/stay" element={<StayPage />} />
                <Route path="/stay-request" element={<StayRequestPage />} />
                <Route path="/stay-form" element={<Navigate to="/stay-request" replace />} />
                <Route path="/adoptabledogs" element={<AdoptableDogsPage />} />
                <Route path="/adoptabledogs/:slug" element={<DogDetailPage />} />
                <Route path="/learn-about-adoption" element={<LearnAboutAdoptionPage />} />
                <Route path="/adopt" element={<AdoptApplicationPage />} />
                <Route path="/foster" element={<FosterPage />} />
                <Route path="/foster-application" element={<FosterApplicationPage />} />
                <Route path="/foster-inquiry" element={<FosterInquiryPage />} />
                <Route
                  path="/fosterapplication"
                  element={<Navigate to="/foster-application" replace />}
                />
                <Route path="/foster-success-stories" element={<FosterStoriesPage />} />
                <Route path="/volunteer" element={<VolunteerPage />} />
                <Route path="/volunteer-signup" element={<VolunteerSignUpPage />} />
                <Route path="/volunteersignup" element={<Navigate to="/volunteer-signup" replace />} />
                <Route path="/volunteerjobs" element={<VolunteerJobsPage />} />
                <Route path="/volunteerjobs/:slug" element={<VolunteerJobDetailPage />} />
                <Route path="/virtuallyvolunteer" element={<VirtuallyVolunteerPage />} />
                <Route path="/volunteercalendar" element={<VolunteerCalendarPage />} />
                <Route path="/resources" element={<ResourcesPage />} />
                <Route path="/resources/categories/:category" element={<ResourcesPage />} />
                <Route path="/post/:slug" element={<PostDetailPage />} />
                <Route path="/rehomingyourdog" element={<RehomingPage />} />
                <Route path="/rehoming-application" element={<RehomingApplicationPage />} />
                <Route path="/pass-application" element={<Navigate to="/rehoming-application" replace />} />
                <Route path="/faq-askgizmo" element={<FaqAskGizmoPage />} />
                <Route path="/apply" element={<ApplyPage />} />
                <Route path="/donate" element={<DonatePage />} />
                <Route path="/donatenew" element={<DonatePage compact />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/mission" element={<MissionPage />} />
                <Route path="/our-mission" element={<MissionPage />} />
                <Route path="/success-stories" element={<SuccessStoriesPage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/birthdayfundraiser" element={<BirthdayFundraiserPage />} />
                <Route path="/newslettersignup" element={<NewsletterSignupPage />} />
                <Route path="/workflows" element={<WorkflowsPage />} />
                <Route path="/thankyou" element={<ThankYouPage variant="adoption" />} />
                <Route path="/donate-thank-you" element={<ThankYouPage variant="donation" />} />
                <Route path="/askgizmo" element={<AskGizmoPage />} />
                <Route path="/volunteerthankyousignup" element={<VolunteerThankYouPage />} />
                <Route path="/congratulations" element={<CongratulationsPage />} />
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/fostersignup" element={<FosterSignUpPage />} />
                <Route path="/virtualvolunteersignup" element={<VirtuallyVolunteerPage />} />
                <Route
                  path="/adoptabledogs-mickjagger"
                  element={<Navigate to="/adoptabledogs/mick-jagger" replace />}
                />
                <Route path="/adoptabledogs-muffinface" element={<MuffinFacePage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </PublicLayout>
          }
        />
      </Routes>
    </CrmProvider>
  );
}

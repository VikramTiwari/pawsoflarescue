import { useEffect } from 'react';
import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { CrmProvider } from './crm/store';
import { CrmLayout } from './crm/CrmLayout';
import { CrmDashboardPage } from './crm/CrmDashboardPage';
import { CrmDogsPage } from './crm/CrmDogsPage';
import { CrmDogDetailPage } from './crm/CrmDogDetailPage';
import { CrmContactsPage } from './crm/CrmContactsPage';
import { CrmApplicationsPage } from './crm/CrmApplicationsPage';
import { CrmDonationsPage } from './crm/CrmDonationsPage';
import { CrmExpensesPage } from './crm/CrmExpensesPage';
import { CrmTasksPage } from './crm/CrmTasksPage';
import { CrmInboxPage } from './crm/CrmInboxPage';
import { CrmSettingsPage } from './crm/CrmSettingsPage';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { StayPage } from './pages/StayPage';
import { AdoptableDogsPage } from './pages/AdoptableDogsPage';
import { DogDetailPage } from './pages/DogDetailPage';
import { LearnAboutAdoptionPage } from './pages/LearnAboutAdoptionPage';
import { AdoptApplicationPage } from './pages/AdoptApplicationPage';
import { FosterPage } from './pages/FosterPage';
import { FosterStoriesPage } from './pages/FosterStoriesPage';
import { VolunteerPage } from './pages/VolunteerPage';
import { VolunteerJobsPage } from './pages/VolunteerJobsPage';
import { VolunteerJobDetailPage } from './pages/VolunteerJobDetailPage';
import { VirtuallyVolunteerPage } from './pages/VirtuallyVolunteerPage';
import { VolunteerCalendarPage } from './pages/VolunteerCalendarPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { PostDetailPage } from './pages/PostDetailPage';
import { RehomingPage } from './pages/RehomingPage';
import { FaqAskGizmoPage } from './pages/FaqAskGizmoPage';
import { ApplyPage } from './pages/ApplyPage';
import { DonatePage } from './pages/DonatePage';
import { ContactPage } from './pages/ContactPage';
import { MissionPage } from './pages/MissionPage';
import { SuccessStoriesPage } from './pages/SuccessStoriesPage';
import { ShopPage } from './pages/ShopPage';
import { BirthdayFundraiserPage } from './pages/BirthdayFundraiserPage';
import { NewsletterSignupPage } from './pages/NewsletterSignupPage';
import { ThankYouPage } from './pages/ThankYouPage';
import {
  AskGizmoPage,
  CongratulationsPage,
  FeaturesPage,
  FosterSignUpPage,
  MuffinFacePage,
  VolunteerThankYouPage,
} from './pages/ExtraPages';
import { NotFoundPage } from './pages/NotFoundPage';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Paws of L.A. Rescue | Los Angeles',
  '/stay': 'STAY Program | Paws of L.A. Rescue',
  '/adoptabledogs': 'Adoptable Dogs (All) | Paws of L.A. Rescue',
  '/learn-about-adoption': 'ADOPTION PROCESS | Paws of L.A. Rescue',
  '/adopt': 'Adoption Process | Paws of L.A. Rescue',
  '/foster': 'FOSTER | Paws of L.A. Rescue',
  '/foster-success-stories': 'Foster Stories | Paws of L.A. Rescue',
  '/volunteer': 'Volunteer | Paws of L.A. Rescue',
  '/volunteerjobs': 'Open Volunteer Jobs!',
  '/virtuallyvolunteer': 'Virtually Volunteer | Paws of L.A. Rescue',
  '/volunteercalendar': 'Volunteer Calendar | Paws of L.A. Rescue',
  '/resources': 'RESOURCES | Paws of L.A. Rescue',
  '/rehomingyourdog': 'RE-HOMING YOUR DOG | Paws of L.A. Rescue',
  '/faq-askgizmo': 'FAQ/ASK GIZMO | Paws of L.A. Rescue',
  '/apply': 'APPLY | Paws of L.A. Rescue',
  '/donate': 'Donate | Paws of L.A. Rescue',
  '/donatenew': 'DONATE | Paws of L.A. Rescue',
  '/contact': 'Contact us | Paws of L.A. Rescue',
  '/mission': 'OUR MISSION | Paws of L.A. Rescue',
  '/our-mission': 'Our Mission | Paws of L.A. Rescue',
  '/success-stories': 'SUCCESS STORIES | Paws of L.A. Rescue',
  '/shop': 'SHOP MERCH | Paws of L.A. Rescue',
  '/birthdayfundraiser': 'Birthday Fundraiser | Paws of L.A. Rescue',
  '/newslettersignup': 'NEWSLETTERSIGNUP | Paws of L.A. Rescue',
  '/crm': 'Rescue CRM | Paws of L.A. Rescue',
};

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

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1a1a1a]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <CrmProvider>
      <ScrollAndTitle />
      <Routes>
        {/* Internal Rescue CRM */}
        <Route path="/crm" element={<CrmLayout />}>
          <Route index element={<CrmDashboardPage />} />
          <Route path="dogs" element={<CrmDogsPage />} />
          <Route path="dogs/:id" element={<CrmDogDetailPage />} />
          <Route path="contacts" element={<CrmContactsPage />} />
          <Route path="applications" element={<CrmApplicationsPage />} />
          <Route path="donations" element={<CrmDonationsPage />} />
          <Route path="expenses" element={<CrmExpensesPage />} />
          <Route path="tasks" element={<CrmTasksPage />} />
          <Route path="inbox" element={<CrmInboxPage />} />
          <Route path="settings" element={<CrmSettingsPage />} />
        </Route>

        {/* Public Website */}
        <Route
          path="*"
          element={
            <PublicLayout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/stay" element={<StayPage />} />
                <Route path="/adoptabledogs" element={<AdoptableDogsPage />} />
                <Route path="/adoptabledogs/:slug" element={<DogDetailPage />} />
                <Route path="/learn-about-adoption" element={<LearnAboutAdoptionPage />} />
                <Route path="/adopt" element={<AdoptApplicationPage />} />
                <Route path="/foster" element={<FosterPage />} />
                <Route path="/foster-success-stories" element={<FosterStoriesPage />} />
                <Route path="/volunteer" element={<VolunteerPage />} />
                <Route path="/volunteerjobs" element={<VolunteerJobsPage />} />
                <Route path="/volunteerjobs/:slug" element={<VolunteerJobDetailPage />} />
                <Route path="/virtuallyvolunteer" element={<VirtuallyVolunteerPage />} />
                <Route path="/volunteercalendar" element={<VolunteerCalendarPage />} />
                <Route path="/resources" element={<ResourcesPage />} />
                <Route path="/resources/categories/:category" element={<ResourcesPage />} />
                <Route path="/post/:slug" element={<PostDetailPage />} />
                <Route path="/rehomingyourdog" element={<RehomingPage />} />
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

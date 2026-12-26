export const EXTERNAL_LINKS = {
  ralphsRewards: 'https://www.ralphs.com/topic/community-contribution-2',
  amazonWishlist:
    'https://www.amazon.com/registry/wishlist/UA69ECEANCR6/ref=cm_sw_r_cp_ep_ws_ar7-AbMTRATMZ',
  amazonSmile: 'https://smile.amazon.com/ch/82-5522526',
  facebook: 'https://www.facebook.com/pawsoflarescue',
  facebookFundraiser: 'https://www.facebook.com/fund/PawsofLArescue/',
  instagram: 'https://www.instagram.com/pawsoflarescue',
  bonfireShop: 'https://www.bonfire.com/store/pawsoflarescue/',
  donorboxMain: 'https://donorbox.org/pawsoflarescue',
  donorboxMonthly: 'https://donorbox.org/pawsoflarescue-2',
  email: 'mailto:info@pawsoflarescue.org',
  volunteerEmail: 'mailto:volunteer@pawsoflarescue.org',
} as const;

export const ORG_INFO = {
  name: 'Paws of L.A. Rescue',
  tagline:
    'We are a 501(c)3 foster-based dog rescue saving neglected and abandoned dogs, mending their broken hearts and finding their forever homes.',
  privacyNote: 'We respect your privacy and will not share your information.',
  phone: '310-845-6418',
  email: 'info@pawsoflarescue.org',
  volunteerEmail: 'volunteer@pawsoflarescue.org',
  ein: '82-5522526',
  location: 'Los Angeles, California',
} as const;

export interface NavItem {
  label: string;
  to: string;
  external?: boolean;
  children?: { label: string; to: string; external?: boolean }[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Adopt',
    to: '/adoptabledogs',
    children: [
      { label: 'Adoptable Dogs', to: '/adoptabledogs' },
      { label: 'Adoption Process', to: '/learn-about-adoption' },
      { label: 'Adoption Stories', to: '/resources/categories/happilyeverafters' },
    ],
  },
  {
    label: 'Foster',
    to: '/foster',
    children: [
      { label: 'Foster Process', to: '/foster' },
      { label: 'Foster Stories', to: '/foster-success-stories' },
    ],
  },
  {
    label: 'Volunteer',
    to: '/volunteer',
    children: [{ label: 'Open Roles', to: '/volunteerjobs' }],
  },
  {
    label: 'Resources',
    to: '/resources',
    children: [
      { label: 'P.A.S.S. Program', to: '/rehomingyourdog' },
      { label: 'FAQ / Ask Gizmo', to: '/faq-askgizmo' },
      { label: 'Tips & Tricks Videos', to: '/resources/categories/tipsandtricksvideotutorials' },
      { label: 'Events', to: '/resources/categories/events' },
    ],
  },
  {
    label: 'Apply',
    to: '/apply',
    children: [
      { label: 'Adoption Application', to: '/adopt' },
      { label: 'Apply to Foster', to: '/foster-application' },
      { label: 'Sign Up to Volunteer', to: '/volunteer-signup' },
    ],
  },
];

export const FOOTER_COLUMNS = {
  adopt: {
    heading: 'Adopt',
    links: [
      { label: 'Adoption Application', to: '/adopt' },
      { label: 'Adoption Process', to: '/learn-about-adoption' },
      { label: 'Why Adopt?', to: '/learn-about-adoption#why-adopt' },
      { label: 'Adoption Stories', to: '/resources/categories/happilyeverafters' },
    ],
  },
  foster: {
    heading: 'Foster',
    links: [
      { label: 'Foster Application', to: '/foster-application' },
      { label: 'Foster FAQ', to: '/foster#faqs' },
      { label: 'Foster Process', to: '/foster' },
      { label: 'Foster Stories', to: '/foster-success-stories' },
    ],
  },
  org: {
    heading: 'Our Organization',
    links: [
      { label: 'Our Mission', to: '/mission' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Process Guides', to: '/workflows' },
      { label: 'Member Portal', to: '/login' },
      { label: 'Staff CRM', to: '/crm' },
    ],
  },
  help: {
    heading: 'Ways to Help',
    links: [
      { label: 'Monthly Donations', to: '/donate' },
      { label: 'Amazon Wish List', to: EXTERNAL_LINKS.amazonWishlist, external: true },
      { label: 'Link us as your Ralphs Charity', to: EXTERNAL_LINKS.ralphsRewards, external: true },
      { label: 'Volunteer', to: '/volunteer' },
      { label: 'Become a Partner', to: EXTERNAL_LINKS.email, external: true },
    ],
  },
} as const;

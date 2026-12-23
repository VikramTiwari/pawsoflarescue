export const EXTERNAL_LINKS = {
  stayForm: 'https://forms.gle/WVCZhDLy5RdUTdvc6',
  adoptionForm:
    'https://docs.google.com/forms/d/e/1FAIpQLSdwn4Ca6SfP8p8vWSw9JxvVtjVL2Z2kGsxV_fDq5_wGmNkJtw/viewform',
  fosterForm:
    'https://docs.google.com/forms/d/e/1FAIpQLScMnlvrJRf-egqarBZ3UmKrOSZr2MMdMOiWQ97F2D0sZA-BhA/viewform',
  fosterInquiry: 'https://pawsoflarescuenpc.my.site.com/fostersignup/',
  volunteerForm:
    'https://docs.google.com/forms/d/e/1FAIpQLScZ3sCgb2iICI4kJS-bCuNuellRscvINI7hWQYRNaLngAVNEw/viewform?usp=share_link',
  volunteerSalesforce:
    'https://pawsoflarescue.my.salesforce-sites.com/forms/apex/b3f__formcomplete?id=a1L8X00000H3DSyUAN',
  rehomingForm:
    'https://docs.google.com/forms/d/1O9VF4nUDQ-TgTZvKOxedyWOE_GF8JHY0FIWYUpvDXDU/viewform?edit_requested=true',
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
    label: 'ADOPT',
    to: '/adoptabledogs',
    children: [
      { label: 'ADOPTABLE DOGS', to: '/adoptabledogs' },
      { label: 'ADOPTION PROCESS', to: '/learn-about-adoption' },
      { label: 'ADOPTION STORIES', to: '/resources/categories/happilyeverafters' },
    ],
  },
  {
    label: 'FOSTER',
    to: '/foster',
    children: [
      { label: 'Foster Process', to: '/foster' },
      { label: 'Foster Stories', to: '/foster-success-stories' },
    ],
  },
  {
    label: 'VOLUNTEER',
    to: '/volunteer',
    children: [{ label: 'OPEN ROLES', to: '/volunteerjobs' }],
  },
  {
    label: 'RESOURCES',
    to: '/resources',
    children: [
      { label: 'PASS PROGRAM', to: '/rehomingyourdog' },
      { label: 'FAQ/ASK GIZMO', to: '/faq-askgizmo' },
      { label: 'TIPS & TRICKS VIDEOS', to: '/resources/categories/tipsandtricksvideotutorials' },
      { label: 'EVENTS', to: '/resources/categories/events' },
    ],
  },
  {
    label: 'APPLY',
    to: '/apply',
    children: [
      { label: 'Adoption Process', to: '/adopt' },
      { label: 'APPLY TO FOSTER', to: EXTERNAL_LINKS.fosterForm, external: true },
      { label: 'SIGN UP TO VOLUNTEER', to: EXTERNAL_LINKS.volunteerForm, external: true },
    ],
  },
];

export const FOOTER_COLUMNS = {
  adopt: {
    heading: 'ADOPT',
    links: [
      { label: 'Adoption Application', to: '/adopt' },
      { label: 'Adoption Process', to: '/learn-about-adoption' },
      { label: 'Why Adopt?', to: '/learn-about-adoption#why-adopt' },
      { label: 'Adoption Stories', to: '/resources/categories/happilyeverafters' },
    ],
  },
  foster: {
    heading: 'FOSTER',
    links: [
      { label: 'Foster Application', to: EXTERNAL_LINKS.fosterForm, external: true },
      { label: 'Foster FAQ', to: '/foster#faqs' },
      { label: 'Foster Process', to: '/foster' },
      { label: 'Foster Stories', to: '/foster-success-stories' },
    ],
  },
  org: {
    heading: 'OUR ORGANIZATION',
    links: [
      { label: 'Our Mission', to: '/mission' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Process Guides', to: '/workflows' },
      { label: 'Member Portal', to: '/login' },
      { label: 'Staff CRM', to: '/crm' },
    ],
  },
  help: {
    heading: 'WAYS TO HELP',
    links: [
      { label: 'Monthly Donations', to: '/donate' },
      { label: 'Amazon Wish List', to: EXTERNAL_LINKS.amazonWishlist, external: true },
      { label: 'Link us as your Ralphs Charity', to: EXTERNAL_LINKS.ralphsRewards, external: true },
      { label: 'Volunteer', to: '/volunteer' },
      { label: 'Become a Partner', to: EXTERNAL_LINKS.email, external: true },
    ],
  },
} as const;

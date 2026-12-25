export type DogStage =
  | 'Intake'
  | 'Medical Hold'
  | 'In Foster'
  | 'Available'
  | 'Trial Period'
  | 'Adopted';

export interface MedicalRecord {
  wellnessExam: boolean;
  spayedNeutered: boolean;
  vaccinated: boolean;
  heartwormTest: boolean;
  fleaTick: boolean;
  dewormed: boolean;
  bloodPanel: boolean;
  microchipped: boolean;
  microchipNumber?: string;
}

export interface CrmDog {
  id: string;
  slug: string;
  name: string;
  shortSubtitle: string;
  age: string;
  weight: string;
  breed: string;
  location: string;
  locationNote?: string;
  attributes: string[];
  summaryParagraphs: string[];
  fullBioParagraphs: string[];
  thumbnail: string;
  gallery: string[];
  stage: DogStage;
  intakeDate: string;
  source: 'City Shelter' | 'Owner Surrender (PASS)' | 'Stray' | 'Transfer';
  fosterContactId?: string;
  adopterContactId?: string;
  showOnWebsite: boolean;
  medical: MedicalRecord;
  notes: string;
}

export type ContactRole =
  | 'Adopter'
  | 'Foster'
  | 'Volunteer'
  | 'Donor'
  | 'PASS Family'
  | 'STAY Family'
  | 'Partner';

export interface CrmContact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  roles: ContactRole[];
  housing: 'Own' | 'Rent' | 'Unknown';
  landlordConsent: boolean;
  ageVerified21: boolean;
  ageVerified25: boolean;
  backgroundCheck: boolean;
  volunteerArea?: string;
  notes: { id: string; date: string; text: string }[];
  createdAt: string;
}

export type ApplicationType = 'Adoption' | 'Foster' | 'Volunteer' | 'S.T.A.Y.' | 'P.A.S.S.';

export type ApplicationStatus =
  | 'New'
  | 'Screening'
  | 'Consult Call'
  | 'Meet & Greet'
  | 'Home Check'
  | 'Trial Period'
  | 'Approved'
  | 'Declined';

export interface CrmApplication {
  id: string;
  type: ApplicationType;
  status: ApplicationStatus;
  applicantName: string;
  email: string;
  phone: string;
  city: string;
  dogName?: string;
  contactId?: string;
  summary: string;
  submittedAt: string;
  assignedTo: string;
  reviewerNotes: string;
  housing?: 'Own' | 'Rent';
  landlordConsent?: boolean;
  documents?: {
    vaccineRecords: boolean;
    spayNeuterCert: boolean;
    rabiesCert: boolean;
    microchipRecords: boolean;
    medicationsList: boolean;
    photosVideos: boolean;
  };
  details?: Record<string, unknown>;
}

export type DonationMethod = 'Donorbox' | 'PayPal' | 'Venmo' | 'Zelle' | 'Check' | 'Ralphs';
export type DonationFrequency = 'One-time' | 'Monthly' | 'Quarterly';
export type StewardshipStatus = 'Pending Letter' | 'Letter Written' | 'Mailed';

export interface CrmDonation {
  id: string;
  donorName: string;
  email: string;
  amount: number;
  frequency: DonationFrequency;
  method: DonationMethod;
  date: string;
  honoree?: string;
  comment?: string;
  stewardshipStatus: StewardshipStatus;
  taxReceiptSent: boolean;
  contactId?: string;
}

export type ExpenseCategory = 'MEDICAL' | 'SUPPLIES' | 'EXTRA TLC';

export interface CrmExpense {
  id: string;
  dogId?: string;
  dogName: string;
  category: ExpenseCategory;
  item: string;
  vendor: string;
  amount: number;
  date: string;
}

export type TaskPriority = 'Urgent' | 'High' | 'Normal';
export type TaskStatus = 'Open' | 'In Progress' | 'Done';

export interface CrmTask {
  id: string;
  title: string;
  assignee: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  relatedType?: 'Dog' | 'Application' | 'Donation' | 'General';
  relatedLabel?: string;
}

export interface CrmMessage {
  id: string;
  source: 'Contact Form' | 'Ask Gizmo' | 'Birthday Pledge' | 'Newsletter';
  name: string;
  email: string;
  phone?: string;
  subject: string;
  body: string;
  date: string;
  status: 'Open' | 'Resolved';
  answer?: string;
  birthday?: string;
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  text: string;
  kind: 'dog' | 'contact' | 'application' | 'donation' | 'expense' | 'task' | 'inbox';
}

export interface CrmState {
  dogs: CrmDog[];
  contacts: CrmContact[];
  applications: CrmApplication[];
  donations: CrmDonation[];
  expenses: CrmExpense[];
  tasks: CrmTask[];
  messages: CrmMessage[];
  activities: ActivityEntry[];
}

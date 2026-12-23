import { z } from 'zod';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailSchema = z.string().trim().regex(emailRegex, 'Valid email is required.');

export const dogStageSchema = z.enum([
  'Intake',
  'Medical Hold',
  'In Foster',
  'Available',
  'Trial Period',
  'Adopted',
]);

export const dogSourceSchema = z.enum([
  'City Shelter',
  'Owner Surrender (PASS)',
  'Stray',
  'Transfer',
]);

export const medicalRecordSchema = z.object({
  wellnessExam: z.boolean().default(false),
  spayedNeutered: z.boolean().default(false),
  vaccinated: z.boolean().default(false),
  heartwormTest: z.boolean().default(false),
  fleaTick: z.boolean().default(false),
  dewormed: z.boolean().default(false),
  bloodPanel: z.boolean().default(false),
  microchipped: z.boolean().default(false),
  microchipNumber: z.string().trim().max(100).optional(),
});

export const createDogSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  slug: z.string().trim().min(1).max(140).optional(),
  name: z.string().trim().min(1, 'Dog name is required.').max(120),
  shortSubtitle: z.string().trim().max(400).optional(),
  age: z.string().trim().max(80).optional(),
  weight: z.string().trim().max(80).optional(),
  breed: z.string().trim().max(120).optional(),
  location: z.string().trim().max(120).optional(),
  locationNote: z.string().trim().max(240).nullable().optional(),
  attributes: z.array(z.string().trim().max(80)).max(30).optional(),
  summaryParagraphs: z.array(z.string().max(4000)).max(20).optional(),
  fullBioParagraphs: z.array(z.string().max(4000)).max(30).optional(),
  thumbnail: z.string().trim().max(500).optional(),
  gallery: z.array(z.string().trim().max(500)).max(30).optional(),
  stage: dogStageSchema.optional(),
  intakeDate: z.string().trim().max(40).optional(),
  source: dogSourceSchema.optional(),
  fosterContactId: z.string().trim().max(120).nullable().optional(),
  adopterContactId: z.string().trim().max(120).nullable().optional(),
  showOnWebsite: z.boolean().optional(),
  medical: medicalRecordSchema.optional(),
  notes: z.string().max(10000).optional(),
});

export const updateDogSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  shortSubtitle: z.string().trim().max(400).optional(),
  age: z.string().trim().max(80).optional(),
  weight: z.string().trim().max(80).optional(),
  breed: z.string().trim().max(120).optional(),
  location: z.string().trim().max(120).optional(),
  locationNote: z.string().trim().max(240).nullable().optional(),
  attributes: z.array(z.string().trim().max(80)).max(30).optional(),
  summaryParagraphs: z.array(z.string().max(4000)).max(20).optional(),
  fullBioParagraphs: z.array(z.string().max(4000)).max(30).optional(),
  thumbnail: z.string().trim().max(500).optional(),
  gallery: z.array(z.string().trim().max(500)).max(30).optional(),
  stage: dogStageSchema.optional(),
  fosterContactId: z.string().trim().max(120).nullable().optional(),
  adopterContactId: z.string().trim().max(120).nullable().optional(),
  showOnWebsite: z.boolean().optional(),
  medical: medicalRecordSchema.partial().optional(),
  notes: z.string().max(10000).optional(),
});

export const contactRoleSchema = z.enum([
  'Adopter',
  'Foster',
  'Volunteer',
  'Donor',
  'PASS Family',
  'STAY Family',
  'Partner',
]);

export const housingSchema = z.enum(['Own', 'Rent', 'Unknown']);

export const createContactSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  firstName: z.string().trim().min(1, 'Valid firstName and email are required.').max(120),
  lastName: z.string().trim().max(120).optional(),
  email: emailSchema,
  phone: z.string().trim().max(60).optional(),
  city: z.string().trim().max(120).optional(),
  roles: z.array(contactRoleSchema).max(10).optional(),
  housing: housingSchema.optional(),
  landlordConsent: z.boolean().optional(),
  ageVerified21: z.boolean().optional(),
  ageVerified25: z.boolean().optional(),
  backgroundCheck: z.boolean().optional(),
  volunteerArea: z.string().trim().max(160).nullable().optional(),
  initialNote: z.string().trim().max(4000).optional(),
});

export const updateContactSchema = createContactSchema.partial().omit({ id: true, initialNote: true });

export const createContactNoteSchema = z.object({
  text: z.string().trim().min(1, 'Note text is required.').max(4000),
});

export const applicationTypeSchema = z.enum([
  'Adoption',
  'Foster',
  'Volunteer',
  'S.T.A.Y.',
  'P.A.S.S.',
]);

export const applicationStatusSchema = z.enum([
  'New',
  'Screening',
  'Consult Call',
  'Meet & Greet',
  'Home Check',
  'Trial Period',
  'Approved',
  'Declined',
]);

export const applicationDocumentsSchema = z.object({
  vaccineRecords: z.boolean().default(false),
  spayNeuterCert: z.boolean().default(false),
  rabiesCert: z.boolean().default(false),
  microchipRecords: z.boolean().default(false),
  medicationsList: z.boolean().default(false),
  photosVideos: z.boolean().default(false),
});

export const createApplicationSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  type: applicationTypeSchema.optional(),
  status: applicationStatusSchema.optional(),
  applicantName: z.string().trim().min(1, 'Valid applicantName and email are required.').max(160),
  email: emailSchema,
  phone: z.string().trim().max(60).optional(),
  city: z.string().trim().max(120).optional(),
  dogName: z.string().trim().max(120).nullable().optional(),
  summary: z.string().max(8000).optional(),
  assignedTo: z.string().trim().max(120).optional(),
  reviewerNotes: z.string().max(8000).optional(),
  housing: z.enum(['Own', 'Rent']).nullable().optional(),
  landlordConsent: z.boolean().nullable().optional(),
  documents: applicationDocumentsSchema.nullable().optional(),
  website: z.string().max(500).optional(), // honeypot
});

export const updateApplicationSchema = z.object({
  status: applicationStatusSchema.optional(),
  reviewerNotes: z.string().max(8000).optional(),
  assignedTo: z.string().trim().max(120).optional(),
  dogName: z.string().trim().max(120).nullable().optional(),
  documents: applicationDocumentsSchema.nullable().optional(),
});

export const donationFrequencySchema = z.enum(['One-time', 'Monthly', 'Quarterly']);
export const donationMethodSchema = z.enum([
  'Donorbox',
  'PayPal',
  'Venmo',
  'Zelle',
  'Check',
  'Ralphs',
]);
export const stewardshipStatusSchema = z.enum([
  'Pending Letter',
  'Letter Written',
  'Mailed',
]);

export const createDonationSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  donorName: z.string().trim().min(1, 'donorName and positive amount are required.').max(160),
  email: emailSchema.optional(),
  amount: z.coerce.number().finite().positive('Amount must be positive.').max(1_000_000),
  frequency: donationFrequencySchema.optional(),
  method: donationMethodSchema.optional(),
  date: z.string().trim().max(40).optional(),
  honoree: z.string().trim().max(160).nullable().optional(),
  comment: z.string().max(2000).nullable().optional(),
  stewardshipStatus: stewardshipStatusSchema.optional(),
  taxReceiptSent: z.boolean().optional(),
  website: z.string().max(500).optional(), // honeypot
});

export const updateDonationSchema = z.object({
  stewardshipStatus: stewardshipStatusSchema.optional(),
  taxReceiptSent: z.boolean().optional(),
});

export const expenseCategorySchema = z.enum(['MEDICAL', 'SUPPLIES', 'EXTRA TLC']);

export const createExpenseSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  dogId: z.string().trim().max(120).nullable().optional(),
  dogName: z.string().trim().max(120).optional(),
  category: expenseCategorySchema.optional(),
  item: z.string().trim().min(1, 'item and positive amount are required.').max(200),
  vendor: z.string().trim().max(160).optional(),
  amount: z.coerce.number().finite().positive('Amount must be positive.').max(1_000_000),
  date: z.string().trim().max(40).optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial().omit({ id: true });

export const taskPrioritySchema = z.enum(['Urgent', 'High', 'Normal']);
export const taskStatusSchema = z.enum(['Open', 'In Progress', 'Done']);
export const taskRelatedTypeSchema = z.enum(['Dog', 'Application', 'Donation', 'General']);

export const createTaskSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  title: z.string().trim().min(1, 'Task title is required.').max(240),
  assignee: z.string().trim().max(120).optional(),
  dueDate: z.string().trim().max(40).optional(),
  priority: taskPrioritySchema.optional(),
  status: taskStatusSchema.optional(),
  relatedType: taskRelatedTypeSchema.nullable().optional(),
  relatedLabel: z.string().trim().max(160).nullable().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(240).optional(),
  assignee: z.string().trim().max(120).optional(),
  dueDate: z.string().trim().max(40).optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  relatedType: taskRelatedTypeSchema.nullable().optional(),
  relatedLabel: z.string().trim().max(160).nullable().optional(),
});

export const messageSourceSchema = z.enum([
  'Contact Form',
  'Ask Gizmo',
  'Birthday Pledge',
  'Newsletter',
]);

export const createMessageSchema = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  source: messageSourceSchema.optional(),
  name: z.string().trim().max(160).optional(),
  email: emailSchema,
  phone: z.string().trim().max(60).nullable().optional(),
  subject: z.string().trim().max(240).optional(),
  body: z.string().max(8000).optional(),
  birthday: z.string().trim().max(40).nullable().optional(),
  website: z.string().max(500).optional(), // honeypot
});

export const updateMessageSchema = z.object({
  status: z.enum(['Open', 'Resolved']).optional(),
  answer: z.string().max(8000).nullable().optional(),
});

export const importBackupSchema = z.object({
  dogs: z.array(z.record(z.string(), z.unknown())),
  contacts: z.array(z.record(z.string(), z.unknown())),
  applications: z.array(z.record(z.string(), z.unknown())).optional(),
  donations: z.array(z.record(z.string(), z.unknown())).optional(),
  expenses: z.array(z.record(z.string(), z.unknown())).optional(),
  tasks: z.array(z.record(z.string(), z.unknown())).optional(),
  messages: z.array(z.record(z.string(), z.unknown())).optional(),
  activities: z.array(z.record(z.string(), z.unknown())).optional(),
});

export const createVolunteerShiftSchema = z.object({
  dateLabel: z.string().trim().min(1, 'Date label is required.').max(80),
  timeLabel: z.string().trim().min(1, 'Time label is required.').max(80),
  title: z.string().trim().min(1, 'Shift title is required.').max(160),
  location: z.string().trim().min(1, 'Location is required.').max(160),
  shiftType: z.enum(['On-Site', 'Remote']),
  capacity: z.coerce.number().int().min(1).max(500).optional(),
});

export const volunteerRsvpSchema = z.object({
  clientKey: z.string().trim().min(4, 'clientKey is required.').max(120),
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().regex(emailRegex, 'Valid email is required.').optional().or(z.literal('')),
});

export function formatZodError(error: z.ZodError): string {
  const first = error.issues[0];
  if (!first) return 'Invalid request payload.';
  const pathStr = first.path.length > 0 ? `${first.path.join('.')}: ` : '';
  return `${pathStr}${first.message}`;
}

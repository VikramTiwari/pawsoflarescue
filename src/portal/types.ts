export type UserRole = 'admin' | 'coordinator' | 'volunteer' | 'foster' | 'pet_parent';

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  coordinator: 'Coordinator',
  volunteer: 'Volunteer',
  foster: 'Foster Parent',
  pet_parent: 'Pet Parent / Supporter',
};

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  city?: string;
}

export interface ManagedUser extends AuthUser {
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export type WorkflowCategory =
  | 'adoption'
  | 'fundraising'
  | 'foster'
  | 'intake'
  | 'volunteer'
  | 'pass_stay'
  | 'custom';

export const WORKFLOW_CATEGORY_LABELS: Record<WorkflowCategory, string> = {
  adoption: 'Adoption',
  fundraising: 'Fundraising',
  foster: 'Foster Care',
  intake: 'Dog Intake & Medical',
  volunteer: 'Volunteer Onboarding',
  pass_stay: 'S.T.A.Y. / P.A.S.S.',
  custom: 'Custom Process',
};

export interface WorkflowTemplateStep {
  id: string;
  title: string;
  description: string;
  ownerRole: string;
  actionUrl?: string;
  actionLabel?: string;
}

export interface WorkflowRunStep extends WorkflowTemplateStep {
  done: boolean;
  doneBy?: string;
  doneAt?: string;
  note?: string;
}

export interface WorkflowTemplate {
  id: string;
  slug: string;
  title: string;
  category: WorkflowCategory;
  summary: string;
  audienceRoles: UserRole[];
  steps: WorkflowTemplateStep[];
  isSystem: boolean;
}

export interface WorkflowRun {
  id: string;
  templateId: string | null;
  title: string;
  category: WorkflowCategory;
  status: 'Active' | 'Completed' | 'Archived';
  ownerUserId: string | null;
  ownerName: string;
  ownerEmail?: string;
  linkedEntityType?: string;
  linkedEntityLabel?: string;
  visibilityRoles: UserRole[];
  steps: WorkflowRunStep[];
  createdAt: string;
  updatedAt: string;
}

export function isStaffRole(role: UserRole | undefined | null): boolean {
  return role === 'admin' || role === 'coordinator';
}

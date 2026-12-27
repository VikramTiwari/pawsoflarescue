import type { UserRole } from '../src/portal/types';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface Env {
  DB: D1Database;
  UPLOADS: R2Bucket;
  ASSETS: Fetcher;
  CRM_ADMIN_EMAIL?: string;
  CRM_ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
  DONORBOX_WEBHOOK_SECRET?: string;
  ALLOWED_ORIGINS?: string;
  PUBLIC_SITE_URL?: string;
  ALLOW_DEMO_ACCOUNTS?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  STAFF_ALERT_EMAIL?: string;
  ENABLE_RATE_LIMITS?: string;
}

export type AppVariables = {
  authUser: AuthUser;
};

export type AppEnv = {
  Bindings: Env;
  Variables: AppVariables;
};

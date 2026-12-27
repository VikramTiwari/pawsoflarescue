import type { Context } from 'hono';
import type { AppEnv, Env } from './env';

export interface EmailPayload {
  to: string;
  subject: string;
  text: string;
}

export interface EmailResult {
  sent: boolean;
  skipped?: boolean;
  id?: string;
  error?: string;
}

const DEFAULT_FROM = 'Paws of L.A. Rescue <noreply@pawsoflarescue.org>';
const NONPROFIT_EIN = '82-5522526';

export function runWaitUntil(c: Context<AppEnv>, promise: Promise<unknown>): void {
  const safe = promise.catch((err) => {
    console.warn(
      JSON.stringify({
        level: 'warn',
        msg: 'background task failed',
        error: err instanceof Error ? err.message : String(err),
      })
    );
  });
  try {
    c.executionCtx.waitUntil(safe);
  } catch {
    // executionCtx may be absent in unit tests or Node runtimes
    void safe;
  }
}

export async function sendEmail(env: Env, payload: EmailPayload): Promise<EmailResult> {
  const apiKey = env.RESEND_API_KEY?.trim();
  const to = payload.to.trim();
  if (!apiKey || !to || !to.includes('@')) {
    return { sent: false, skipped: true };
  }
  const from = env.EMAIL_FROM?.trim() || DEFAULT_FROM;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: payload.subject,
        text: payload.text,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.warn(
        JSON.stringify({ level: 'warn', msg: 'resend api error', status: res.status, errText })
      );
      return { sent: false, error: `HTTP ${res.status}` };
    }
    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return { sent: true, id: data.id };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : 'network error' };
  }
}

export async function sendPasswordResetEmail(
  env: Env,
  to: string,
  resetUrl: string
): Promise<void> {
  await sendEmail(env, {
    to,
    subject: 'Reset your Paws of L.A. Rescue password',
    text: [
      'Hi,',
      '',
      'We received a request to reset your password for Paws of L.A. Rescue.',
      `Reset your password within 1 hour using this link:\n${resetUrl}`,
      '',
      'If you did not request this, you can safely ignore this email.',
      '',
      '— Paws of L.A. Rescue',
    ].join('\n'),
  });
}

export async function notifyApplicationSubmitted(
  env: Env,
  params: {
    id: string;
    type: string;
    applicantName: string;
    email: string;
    dogName?: string | null;
  }
): Promise<void> {
  const dogLine = params.dogName ? ` for ${params.dogName}` : '';
  const tasks: Promise<EmailResult>[] = [
    sendEmail(env, {
      to: params.email,
      subject: `We received your ${params.type} submission — Paws of L.A. Rescue`,
      text: [
        `Hi ${params.applicantName},`,
        '',
        `Thank you for submitting your ${params.type} form${dogLine} with Paws of L.A. Rescue.`,
        `Reference ID: ${params.id}`,
        '',
        'Our volunteer team will review your submission and follow up as soon as possible.',
        '',
        '— Paws of L.A. Rescue (EIN ' + NONPROFIT_EIN + ')',
      ].join('\n'),
    }),
  ];

  const staffEmail = env.STAFF_ALERT_EMAIL?.trim();
  if (staffEmail) {
    tasks.push(
      sendEmail(env, {
        to: staffEmail,
        subject: `[CRM] New ${params.type}${dogLine} from ${params.applicantName}`,
        text: [
          `New public ${params.type} submission received.`,
          `Applicant: ${params.applicantName} (${params.email})`,
          params.dogName ? `Dog: ${params.dogName}` : null,
          `Reference ID: ${params.id}`,
        ]
          .filter(Boolean)
          .join('\n'),
      })
    );
  }
  await Promise.all(tasks);
}

export async function notifyDonationReceived(
  env: Env,
  params: {
    id: string;
    donorName: string;
    email: string;
    amount: number;
    frequency: string;
    date: string;
    honoree?: string | null;
  }
): Promise<void> {
  const formatted = `$${Number(params.amount).toFixed(2)}`;
  const tasks: Promise<EmailResult>[] = [];
  if (params.email && params.email !== 'donor@example.com') {
    tasks.push(
      sendEmail(env, {
        to: params.email,
        subject: `Thank you for your ${formatted} gift to Paws of L.A. Rescue`,
        text: [
          `Dear ${params.donorName},`,
          '',
          `Thank you for your generous ${params.frequency.toLowerCase()} gift of ${formatted} on ${params.date}.`,
          params.honoree ? `In honor/memory of: ${params.honoree}` : null,
          `Reference ID: ${params.id}`,
          '',
          `Paws of L.A. Rescue is a registered 501(c)(3) nonprofit (EIN ${NONPROFIT_EIN}).`,
          'No goods or services were provided in exchange for this contribution.',
          '',
          'With gratitude,',
          'Paws of L.A. Rescue',
        ]
          .filter((line) => line !== null)
          .join('\n'),
      })
    );
  }
  const staffEmail = env.STAFF_ALERT_EMAIL?.trim();
  if (staffEmail) {
    tasks.push(
      sendEmail(env, {
        to: staffEmail,
        subject: `[CRM] New ${formatted} donation from ${params.donorName}`,
        text: [
          `Donor: ${params.donorName} (${params.email})`,
          `Amount: ${formatted} (${params.frequency})`,
          `Date: ${params.date}`,
          params.honoree ? `Honoree: ${params.honoree}` : null,
          `Reference ID: ${params.id}`,
        ]
          .filter(Boolean)
          .join('\n'),
      })
    );
  }
  if (tasks.length > 0) await Promise.all(tasks);
}

export async function notifyMessageReceived(
  env: Env,
  params: {
    id: string;
    source: string;
    name: string;
    email: string;
    subject: string;
  }
): Promise<void> {
  const tasks: Promise<EmailResult>[] = [
    sendEmail(env, {
      to: params.email,
      subject: `We received your message — Paws of L.A. Rescue`,
      text: [
        `Hi ${params.name},`,
        '',
        `Thanks for reaching out via "${params.source}" (${params.subject}).`,
        'Our volunteer team has received your note and will reply soon if a response is needed.',
        '',
        '— Paws of L.A. Rescue',
      ].join('\n'),
    }),
  ];
  const staffEmail = env.STAFF_ALERT_EMAIL?.trim();
  if (staffEmail) {
    tasks.push(
      sendEmail(env, {
        to: staffEmail,
        subject: `[CRM] New ${params.source}: ${params.subject}`,
        text: `From: ${params.name} (${params.email})\nSubject: ${params.subject}\nID: ${params.id}`,
      })
    );
  }
  await Promise.all(tasks);
}

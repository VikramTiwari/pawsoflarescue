import { logActivity } from './db';
import type { Env } from './env';
import { sendEmail } from './mailer';

export async function runDailyDigest(env: Env): Promise<{
  cleanedRateLimits: number;
  cleanedResetTokens: number;
  overdueTasks: number;
  staleApplications: number;
}> {
  const nowSec = Math.floor(Date.now() / 1000);
  const today = new Date().toISOString().slice(0, 10);
  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [rlRes, rtRes, overdueRes, staleRes] = await env.DB.batch([
    env.DB.prepare('DELETE FROM rate_limits WHERE expires_at < ?').bind(nowSec),
    env.DB.prepare('DELETE FROM password_reset_tokens WHERE expires_at < ?').bind(nowSec),
    env.DB.prepare(
      "SELECT COUNT(*) AS count FROM tasks WHERE status != 'Done' AND due_date < ?"
    ).bind(today),
    env.DB.prepare(
      "SELECT COUNT(*) AS count FROM applications WHERE status = 'New' AND submitted_at <= ?"
    ).bind(threeDaysAgo),
  ]);

  const cleanedRateLimits = rlRes.meta.changes ?? 0;
  const cleanedResetTokens = rtRes.meta.changes ?? 0;
  const overdueTasks = Number(
    ((overdueRes.results?.[0] as Record<string, unknown> | undefined)?.count ?? 0)
  );
  const staleApplications = Number(
    ((staleRes.results?.[0] as Record<string, unknown> | undefined)?.count ?? 0)
  );

  if (overdueTasks > 0 || staleApplications > 0) {
    await logActivity(
      env.DB,
      'task',
      `Daily digest: ${overdueTasks} overdue task(s), ${staleApplications} unreviewed application(s) (3+ days).`
    );

    const staffEmail = env.STAFF_ALERT_EMAIL?.trim();
    if (staffEmail) {
      await sendEmail(env, {
        to: staffEmail,
        subject: `[CRM Digest] ${overdueTasks} overdue tasks · ${staleApplications} unreviewed apps`,
        text: [
          `Paws of L.A. Rescue — Daily CRM Digest (${today})`,
          '',
          `Overdue open tasks: ${overdueTasks}`,
          `New applications waiting 3+ days: ${staleApplications}`,
          `Expired tokens cleaned: ${cleanedResetTokens}`,
          `Expired rate-limit windows cleaned: ${cleanedRateLimits}`,
        ].join('\n'),
      });
    }
  }

  return { cleanedRateLimits, cleanedResetTokens, overdueTasks, staleApplications };
}

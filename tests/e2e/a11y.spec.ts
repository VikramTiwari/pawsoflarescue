import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

const PUBLIC_AUDIT_ROUTES = [
  '/',
  '/adoptabledogs',
  '/adopt',
  '/foster',
  '/foster-application',
  '/foster-inquiry',
  '/volunteer',
  '/volunteer-signup',
  '/stay-request',
  '/rehoming-application',
  '/volunteercalendar',
  '/resources',
  '/donate',
  '/contact',
  '/faq-askgizmo',
  '/login',
  '/workflows',
];

const CRM_AUDIT_ROUTES = [
  '/crm',
  '/crm/dogs',
  '/crm/contacts',
  '/crm/applications',
  '/crm/donations',
  '/crm/expenses',
  '/crm/tasks',
  '/crm/workflows',
  '/crm/chat',
  '/crm/team',
  '/crm/inbox',
  '/portal',
  '/portal/chat',
];

test.describe('Axe Accessibility Audit (critical & serious)', () => {
  test('key public pages have zero critical or serious axe violations', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run axe WCAG scan on desktop viewport');
    const failures: string[] = [];

    for (const route of PUBLIC_AUDIT_ROUTES) {
      await page.goto(route, { waitUntil: 'load' });
      await expect(page.locator('h1').first()).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      const severe = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );
      if (severe.length > 0) {
        failures.push(
          `${route}: ${severe
            .map((v) => `${v.id} (${v.impact}, ${v.nodes.length} nodes: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 2).join('; ')})`)
            .join(' | ')}`
        );
      }
    }

    expect(failures, failures.join('\n')).toEqual([]);
  });

  test('CRM login and authenticated CRM modules have zero critical or serious axe violations', async ({
    page,
    isMobile,
  }) => {
    test.setTimeout(60_000);
    test.skip(isMobile, 'Run axe WCAG scan on desktop viewport');
    await page.goto('/crm');
    const loginHeading = page.getByRole('heading', { name: 'Paws of L.A. Staff CRM' });
    await expect(loginHeading).toBeVisible();
    const loginResults = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const loginSevere = loginResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(
      loginSevere.map((v) => `${v.id} (${v.impact})`),
      'CRM login axe violations'
    ).toEqual([]);

    await page.getByLabel('Password').fill('paws-admin-dev');
    await page.getByRole('button', { name: 'Sign In to CRM' }).click();
    await expect(page.getByRole('navigation', { name: 'CRM navigation' })).toBeVisible();

    const failures: string[] = [];
    for (const route of CRM_AUDIT_ROUTES) {
      await page.goto(route, { waitUntil: 'load' });
      await expect(page.locator('h1').first()).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      const severe = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );
      if (severe.length > 0) {
        failures.push(
          `${route}: ${severe
            .map((v) => `${v.id} (${v.impact}, ${v.nodes.length} nodes: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 2).join('; ')})`)
            .join(' | ')}`
        );
      }
    }

    expect(failures, failures.join('\n')).toEqual([]);
  });
});

import { test, expect } from '@playwright/test';

test.describe('Site Enhancements (SEO, Shifts, Alumni, Language Toggle, Reset, Donor Statements)', () => {
  test('homepage includes NonprofitOrganization JSON-LD, manifest, and upcoming shifts strip', async ({
    page,
  }) => {
    await page.goto('/');

    const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
    expect(manifestHref).toBe('/manifest.webmanifest');

    const jsonLd = await page.locator('head script[type="application/ld+json"]').first().textContent();
    expect(jsonLd).toContain('"NonprofitOrganization"');
    expect(jsonLd).toContain('82-5522526');

    const shiftsSection = page.getByRole('region', { name: 'Upcoming Volunteer Shifts' });
    await expect(shiftsSection).toBeVisible();
    await expect(shiftsSection.getByRole('link', { name: /View Full Calendar/ })).toHaveAttribute(
      'href',
      '/volunteercalendar'
    );
  });

  test('adoptable dogs page displays Recently Adopted & Alumni showcase', async ({ page }) => {
    await page.goto('/adoptabledogs');
    const alumni = page.getByRole('region', { name: 'Recently Adopted & Alumni' });
    await expect(alumni).toBeVisible();
    await expect(alumni.getByRole('heading', { name: 'TINA', exact: true })).toBeVisible();
    await expect(alumni.getByRole('heading', { name: 'MUFFINFACE', exact: true })).toBeVisible();
    await expect(alumni.getByRole('link', { name: /Read More Success Stories/ })).toHaveAttribute(
      'href',
      '/success-stories'
    );
  });

  test('paired Ask Gizmo posts toggle between English and Spanish and inject BlogPosting JSON-LD', async ({
    page,
  }) => {
    await page.goto('/post/vacunas');
    await expect(page.getByRole('heading', { level: 1, name: /Vacunas/i })).toBeVisible();

    const postLd = await page.locator('#post-jsonld').textContent();
    expect(postLd).toContain('"BlogPosting"');
    expect(postLd).toContain('Las Vacunas Para Los Perros');

    await page.getByRole('link', { name: 'Read in English' }).click();
    await expect(page).toHaveURL(/\/post\/gizmoanswered-vaccines$/);
    await expect(page.getByRole('link', { name: 'Leer en Español' })).toBeVisible();
    await page.getByRole('link', { name: 'Leer en Español' }).click();
    await expect(page).toHaveURL(/\/post\/vacunas$/);
  });

  test('login page supports Forgot Password request and Reset Password link handling', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Forgot password?' }).click();
    await expect(page.getByRole('heading', { name: 'Reset Your Password' })).toBeVisible();
    await page.getByLabel('Email').fill('supporter@example.com');
    await page.getByRole('button', { name: 'Send Reset Link' }).click();
    await expect(page.getByRole('status')).toContainText('If an active account matches that email');

    await page.goto('/login?reset=invalid-reset-token-123456');
    await expect(page.getByRole('heading', { name: 'Choose a New Password' })).toBeVisible();
    await page.getByLabel('New Password', { exact: true }).fill('BrandNewPass123!');
    await page.getByLabel('Confirm New Password', { exact: true }).fill('BrandNewPass123!');
    await page.getByRole('button', { name: 'Save New Password' }).click();
    await expect(page.getByRole('alert')).toContainText(/invalid or has expired/i);
  });

  test('CRM donations Year-End Statements modal aggregates gifts by donor with EIN', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('staff@pawsoflarescue.org');
    await page.getByLabel('Password').fill('paws-admin-dev');
    await page.locator('form').getByRole('button', { name: 'Sign In', exact: true }).click();
    await expect(page).toHaveURL(/\/crm/);

    await page.goto('/crm/donations');
    await page.getByRole('button', { name: 'Year-End Statements' }).click();
    const dialog = page.getByRole('dialog', { name: 'Year-End Donor Statements' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('EIN 82-5522526');

    const viewBtn = dialog.getByRole('button', { name: 'View Statement' }).first();
    await expect(viewBtn).toBeVisible();
    await viewBtn.click();
    await expect(dialog).toContainText('Total Tax-Deductible');
    await expect(dialog.getByRole('button', { name: 'Print / Save PDF' })).toBeVisible();
  });
});

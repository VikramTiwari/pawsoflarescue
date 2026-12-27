import { test, expect } from '@playwright/test';

test.describe('Recent UI Polish, SEO, Forms Cleanup & Mobile Regression Tests', () => {
  test('forms remove Dictate, Save & Resume Link, Draft saved, and single-step header bar; State uses full names', async ({
    page,
  }) => {
    await page.goto('/adopt');
    await expect(page.getByRole('button', { name: /Dictate/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Save & Resume/i })).toHaveCount(0);
    await expect(page.getByText(/Draft saved/i)).toHaveCount(0);

    const stateOption = page.getByLabel('State *').locator('option[value="CA"]');
    await expect(stateOption).toHaveText('California (CA)');

    // Single-step forms omit redundant progress card above the form
    for (const route of ['/foster-inquiry', '/volunteer-signup']) {
      await page.goto(route);
      await expect(page.getByText(/Step 1 of/)).toHaveCount(0);
      await expect(page.getByText(/Draft saved/i)).toHaveCount(0);
    }
  });

  test('navigation, tab titles, MuffinFace adopted status, OG meta, sitemap, and LoginPage phone mask', async ({
    page,
    request,
    isMobile,
  }) => {
    // MuffinFace Alumni Spotlight status
    await page.goto('/adoptabledogs-muffinface');
    await expect(page.getByText(/Adopted — Alumni Spotlight/i)).toBeVisible();
    await expect(page.getByText(/has been adopted/i)).toBeVisible();
    await expect(page.getByRole('link', { name: 'View Adoptable Dogs' })).toHaveAttribute(
      'href',
      '/adoptabledogs'
    );

    // Adoptable Dogs exception copy & Volunteer Title Case button
    await page.goto('/adoptabledogs');
    await expect(page.getByText(/exceptions noted per dog/i)).toBeVisible();
    await page.goto('/volunteer');
    await page.getByRole('tab', { name: 'Show slide 2' }).click();
    await expect(page.getByRole('link', { name: 'View Open Roles', exact: true })).toBeVisible();

    // Title Case browser tab titles
    for (const [route, expected] of [
      ['/newslettersignup', 'Newsletter Signup | Paws of L.A. Rescue'],
      ['/learn-about-adoption', 'Adoption Process | Paws of L.A. Rescue'],
      ['/faq-askgizmo', 'FAQ / Ask Gizmo | Paws of L.A. Rescue'],
      ['/contact', 'Contact Us | Paws of L.A. Rescue'],
    ] as const) {
      await page.goto(route);
      await expect(page).toHaveTitle(expected);
    }

    // OG / Twitter share metadata
    await page.goto('/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /hero-dog\.webp/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image'
    );

    // Title Case header nav (no CSS uppercase transform)
    if (!isMobile) {
      const transform = await page
        .getByRole('navigation', { name: 'Primary navigation' })
        .getByRole('link', { name: 'Adopt', exact: true })
        .evaluate((el) => getComputedStyle(el).textTransform);
      expect(transform).not.toBe('uppercase');
    }

    // Sitemap hygiene
    const smRes = await request.get('/sitemap.xml');
    expect(smRes.ok()).toBe(true);
    const smText = await smRes.text();
    expect(smText).not.toContain('/volunteerjobs/undefined');
    expect(smText).not.toContain('/virtualvolunteersignup');
    expect(smText).toContain('/foster-application');
    expect(smText).toContain('/stay-request');
    expect(smText).toContain('/rehoming-application');

    // LoginPage registration phone masking
    await page.goto('/login');
    await page.getByRole('button', { name: 'Create Account' }).click();
    const phoneInput = page.locator('#acct-phone');
    await phoneInput.fill('3105550199');
    await expect(phoneInput).toHaveValue('(310) 555-0199');
  });

  test('desktop layout uses widened containers and 2-column Resources grid', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop wide layout check');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/resources');
    const gridCols = await page
      .getByTestId('resource-post-card')
      .first()
      .locator('..')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(gridCols).toBe(2);

    const headerWidth = await page
      .locator('header > div')
      .first()
      .evaluate((el) => el.getBoundingClientRect().width);
    expect(headerWidth).toBeGreaterThanOrEqual(1200);
  });

  test('mobile optimizes inputs (>=16px), sticky wizard bar, search width, and touch targets', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile phone regression checks');
    await page.setViewportSize({ width: 390, height: 844 });

    for (const route of ['/', '/adopt', '/contact', '/resources', '/donate', '/login']) {
      await page.goto(route);
      const smallInputs = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            'input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]), select, textarea'
          )
        ).filter((el) => el.getBoundingClientRect().width > 0 && parseFloat(getComputedStyle(el).fontSize) < 16).length
      );
      expect(smallInputs, `Expected 0 <16px inputs on ${route}`).toBe(0);
    }

    // Mobile hamburger touch target >= 44px
    await page.goto('/');
    const menuBox = await page.getByRole('button', { name: 'Open navigation menu' }).boundingBox();
    expect(menuBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(menuBox?.width ?? 0).toBeGreaterThanOrEqual(44);

    // Sticky mobile wizard action bar stays compact (single row)
    await page.goto('/adopt');
    const bar = page.getByRole('button', { name: /Continue to Home & Family/i }).locator('..');
    const barBox = await bar.boundingBox();
    expect(barBox?.height ?? 999).toBeLessThanOrEqual(80);

    // Full-width search bar on /resources
    await page.goto('/resources');
    const searchBox = await page.getByLabel('Search resources').locator('..').boundingBox();
    expect(searchBox?.width ?? 0).toBeGreaterThanOrEqual(320);

    // Zero overflow on narrow 360px phone
    await page.setViewportSize({ width: 360, height: 740 });
    for (const route of ['/', '/adoptabledogs', '/adopt', '/resources', '/donate']) {
      await page.goto(route);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(sw, `No 360px overflow on ${route}`).toBeLessThanOrEqual(361);
    }
  });

  test('CRM Add Contact modal exposes visible labels and site enforces >=12px text', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop CRM modal label check');
    await page.goto('/');
    const tinyCount = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a, p, span, button, label, li')).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && el.textContent?.trim() && parseFloat(getComputedStyle(el).fontSize) < 12;
      }).length
    );
    expect(tinyCount).toBe(0);

    await page.goto('/crm/contacts');
    const loginHeading = page.getByRole('heading', { name: 'Paws of L.A. Staff CRM' });
    const crmReady = page
      .getByRole('navigation', { name: 'CRM navigation' })
      .or(page.getByRole('button', { name: 'Open CRM menu' }));
    await expect(loginHeading.or(crmReady)).toBeVisible();
    if (await loginHeading.isVisible()) {
      await page.getByLabel('Password').fill('paws-admin-dev');
      await page.getByRole('button', { name: 'Sign In to CRM' }).click();
      await expect(crmReady).toBeVisible({ timeout: 15_000 });
    }
    await page.getByRole('button', { name: 'Add Contact' }).click();
    const dlg = page.getByRole('dialog', { name: 'Add Contact' });
    for (const lbl of ['First Name *', 'Last Name', 'Email *', 'Phone', 'City', 'Primary Role', 'Housing']) {
      await expect(dlg.locator('label', { hasText: lbl })).toBeVisible();
    }
  });
});

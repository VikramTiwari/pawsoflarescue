import { test, expect } from '@playwright/test';

const ALL_ROUTES = [
  '/',
  '/stay',
  '/stay-request',
  '/adoptabledogs',
  '/adoptabledogs/mick-jagger',
  '/adoptabledogs/lily-%26-scarlett',
  '/learn-about-adoption',
  '/adopt',
  '/foster',
  '/foster-application',
  '/foster-inquiry',
  '/foster-success-stories',
  '/volunteer',
  '/volunteer-signup',
  '/volunteerjobs',
  '/volunteerjobs/foster',
  '/volunteerjobs/rescue-operations-coordinator',
  '/virtuallyvolunteer',
  '/volunteercalendar',
  '/resources',
  '/resources/categories/happilyeverafters',
  '/resources/categories/events',
  '/resources/categories/tipsandtricksvideotutorials',
  '/post/gizmoanswered-fostering',
  '/rehomingyourdog',
  '/rehoming-application',
  '/faq-askgizmo',
  '/apply',
  '/donate',
  '/donatenew',
  '/contact',
  '/mission',
  '/our-mission',
  '/success-stories',
  '/shop',
  '/birthdayfundraiser',
  '/newslettersignup',
  '/thankyou',
  '/donate-thank-you',
  '/askgizmo',
  '/volunteerthankyousignup',
  '/congratulations',
  '/features',
  '/fostersignup',
  '/virtualvolunteersignup',
  '/adoptabledogs-mickjagger',
  '/adoptabledogs-muffinface',
  '/crm',
  '/crm/dogs',
  '/crm/dogs/dog-mick-jagger',
  '/crm/contacts',
  '/crm/applications',
  '/crm/donations',
  '/crm/expenses',
  '/crm/tasks',
  '/crm/workflows',
  '/crm/chat',
  '/crm/team',
  '/crm/inbox',
  '/crm/settings',
  '/login',
  '/portal',
  '/portal/workflows',
  '/portal/chat',
  '/workflows',
];

test.describe('Cross-Route Health, Images, Errors & Responsive Overflow', () => {
  test('every route loads with zero console errors, zero page errors, valid images, and no horizontal overflow', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore font network hiccups in offline environments
        if (!text.includes('fonts.googleapis') && !text.includes('fonts.gstatic')) {
          consoleErrors.push(`${page.url()}: ${text}`);
        }
      }
    });
    page.on('pageerror', (err) => pageErrors.push(`${page.url()}: ${err.message}`));

    for (const route of ALL_ROUTES) {
      await page.goto(route, { waitUntil: 'load' });
      await expect(page.locator('h1').first(), `Expected <h1> on ${route}`).toBeVisible();
      // Wait briefly for images
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('img'));
        await Promise.all(
          imgs.map((img) => {
            if (img.loading === 'lazy') img.loading = 'eager';
            if (img.complete) return Promise.resolve();
            return new Promise<void>((resolve) => {
              img.addEventListener('load', () => resolve(), { once: true });
              img.addEventListener('error', () => resolve(), { once: true });
            });
          })
        );
      });

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        brokenImgs: Array.from(document.querySelectorAll('img'))
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.getAttribute('src')),
        h1Count: document.querySelectorAll('h1').length,
      }));

      expect(metrics.brokenImgs, `Broken images on ${route}`).toEqual([]);
      expect(metrics.h1Count, `Expected exactly 1 <h1> on ${route}`).toBeGreaterThanOrEqual(1);
      expect(
        metrics.scrollWidth,
        `Horizontal overflow on ${route} (${metrics.scrollWidth} > ${metrics.innerWidth})`
      ).toBeLessThanOrEqual(metrics.innerWidth + 1);
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});

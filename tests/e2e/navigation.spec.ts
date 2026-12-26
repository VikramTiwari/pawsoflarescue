import { test, expect } from '@playwright/test';

test.describe('Header, Dropdowns, Footer & Mobile Navigation', () => {
  test('header action pills and logo navigate accurately', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop header pills tested on desktop viewport');
    await page.goto('/contact');

    await page.getByRole('link', { name: 'Paws of L.A. Rescue Home' }).click();
    await expect(page).toHaveURL(/\/$/);

    const header = page.locator('header');
    await header.getByRole('link', { name: 'S.T.A.Y. Program' }).click();
    await expect(page).toHaveURL(/\/stay$/);

    await header.getByRole('link', { name: 'Adopt a Dog' }).click();
    await expect(page).toHaveURL(/\/adoptabledogs$/);
  });

  test('all 5 desktop dropdown menus open on hover and navigate properly', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Hover dropdowns are desktop only');
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });

    const menuChecks = [
      { parent: 'Adopt', child: 'Adoption Process', expectedPath: '/learn-about-adoption' },
      { parent: 'Adopt', child: 'Adoption Stories', expectedPath: '/resources/categories/happilyeverafters' },
      { parent: 'Foster', child: 'Foster Stories', expectedPath: '/foster-success-stories' },
      { parent: 'Volunteer', child: 'Open Roles', expectedPath: '/volunteerjobs' },
      { parent: 'Resources', child: 'P.A.S.S. Program', expectedPath: '/rehomingyourdog' },
      { parent: 'Resources', child: 'FAQ / Ask Gizmo', expectedPath: '/faq-askgizmo' },
      {
        parent: 'Resources',
        child: 'Tips & Tricks Videos',
        expectedPath: '/resources/categories/tipsandtricksvideotutorials',
      },
      { parent: 'Resources', child: 'Events', expectedPath: '/resources/categories/events' },
      { parent: 'Apply', child: 'Adoption Application', expectedPath: '/adopt' },
    ];

    for (const check of menuChecks) {
      await page.mouse.move(0, 0);
      await nav.getByRole('link', { name: check.parent, exact: true }).hover();
      const item = nav.getByRole('menuitem', { name: check.child, exact: true });
      await expect(item).toBeVisible();
      await item.click();
      await expect(page).toHaveURL(new RegExp(`${check.expectedPath}$`));
    }

    // Escape closes open dropdown (wait for lazy /adopt route & pathname effect to settle)
    await expect(page.getByRole('heading', { name: 'Adoption Application' })).toBeVisible();
    await page.mouse.move(0, 0);
    await nav.getByRole('link', { name: 'Resources', exact: true }).hover();
    await expect(nav.getByRole('menuitem', { name: 'Events' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(nav.getByRole('menuitem', { name: 'Events' })).toBeHidden();
  });

  test('mobile drawer toggles open, expands submenus, and navigates', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile drawer only visible on narrow viewports');
    await page.goto('/');

    const openBtn = page.getByRole('button', { name: 'Open navigation menu' });
    await expect(openBtn).toBeVisible();
    await openBtn.click();

    const drawer = page.getByTestId('mobile-nav-drawer');
    await expect(drawer).toBeVisible();

    await drawer.getByRole('button', { name: 'Toggle Adopt submenu' }).click();
    await drawer.getByRole('link', { name: 'Adoption Process' }).click();
    await expect(page).toHaveURL(/\/learn-about-adoption$/);
    await expect(drawer).toBeHidden();
  });

  test('footer contains all 4 link groups, social links, badges, and working newsletter form', async ({
    page,
  }) => {
    await page.goto('/');
    const footer = page.locator('footer');

    await expect(footer.getByRole('heading', { name: 'Adopt' })).toBeVisible();
    await expect(footer.getByRole('heading', { name: 'Foster' })).toBeVisible();
    await expect(footer.getByRole('heading', { name: 'Our Organization' })).toBeVisible();
    await expect(footer.getByRole('heading', { name: 'Ways to Help' })).toBeVisible();

    // Social links
    await expect(footer.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
      'href',
      /facebook\.com\/pawsoflarescue/
    );
    await expect(footer.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      /instagram\.com\/pawsoflarescue/
    );
    await expect(footer.getByRole('link', { name: 'Amazon', exact: true })).toHaveAttribute(
      'href',
      /amazon\.com\/registry\/wishlist/
    );

    // Newsletter validation error
    await footer.getByLabel('Email address for newsletter').fill('bad-email');
    await footer.getByRole('button', { name: 'Subscribe' }).click();
    await expect(footer.getByRole('alert')).toContainText('valid email');

    // Newsletter success
    await footer.getByLabel('Email address for newsletter').fill('rescue@example.com');
    await footer.getByRole('button', { name: 'Subscribe' }).click();
    await expect(footer.getByRole('status')).toContainText('Thank you for subscribing!');

    // Footer internal navigation
    await footer.getByRole('link', { name: 'Monthly Donations' }).click();
    await expect(page).toHaveURL(/\/donate$/);

    await footer.getByRole('link', { name: 'Our Mission' }).click();
    await expect(page).toHaveURL(/\/mission$/);

    await footer.getByRole('link', { name: 'Contact Us' }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test('renders branded 404 page for unknown routes', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    await expect(page.getByText('404')).toBeVisible();
    await page.getByRole('link', { name: 'Go Home' }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});

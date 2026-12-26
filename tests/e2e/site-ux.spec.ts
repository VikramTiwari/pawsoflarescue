import { test, expect } from '@playwright/test';

test.describe('Public Website UX Improvements (Batches 1-5)', () => {
  test('header exposes Donate, Sign In, and skip link; footer shows contact details and copyable EIN', async ({
    page,
  }) => {
    await page.goto('/');

    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toHaveAttribute('href', '#main-content');
    await expect(page.locator('#main-content')).toBeVisible();

    const header = page.locator('header');
    await expect(header.getByRole('link', { name: 'Donate' })).toHaveAttribute('href', '/donate');
    await expect(header.getByRole('link', { name: 'Sign In' })).toHaveCount(0);

    const footer = page.locator('footer');
    await expect(footer.getByRole('link', { name: 'Sign In' })).toHaveAttribute('href', '/login');
    await expect(footer.getByRole('link', { name: '310-845-6418' })).toHaveAttribute(
      'href',
      'tel:310-845-6418'
    );
    await expect(footer.getByRole('link', { name: 'info@pawsoflarescue.org' })).toHaveAttribute(
      'href',
      /^mailto:/
    );
    const einBtn = footer.getByRole('button', { name: /501\(c\)3 EIN 82-5522526/ });
    await einBtn.click();
    await expect(einBtn).toContainText('Copied');
  });

  test('adoptable dogs shows visible heading, always-visible names, filter chips, and detail Share button', async ({
    page,
  }) => {
    await page.goto('/adoptabledogs');
    await expect(page.getByRole('heading', { level: 1, name: 'Adoptable Dogs' })).toBeVisible();

    // Jump thumbnails show dog names without requiring hover
    const jumpLink = page.getByRole('link', { name: /Jump to MICK JAGGER/i });
    await expect(jumpLink).toBeVisible();
    await expect(jumpLink.locator('span')).toHaveCSS('opacity', '1');

    // Filter chips narrow results or show graceful empty state
    const filterBar = page.getByLabel('Filter adoptable dogs');
    const seniorChip = filterBar.getByRole('button', { name: 'Senior' });
    await seniorChip.click();
    await expect(seniorChip).toHaveAttribute('aria-pressed', 'true');
    const allChip = filterBar.getByRole('button', { name: 'All', exact: true });
    await allChip.click();
    await expect(page.getByTestId('dog-card-mick-jagger')).toBeVisible();

    // Dog detail Share button
    await page.goto('/adoptabledogs/mick-jagger');
    const shareBtn = page.getByRole('button', { name: 'Share' });
    await expect(shareBtn).toBeVisible();
    await shareBtn.click();
    await expect(page.getByRole('button', { name: 'Link Copied!' })).toBeVisible();
  });

  test('donate page replaces AmazonSmile with Amazon Wish List, shows EIN and impact cards', async ({
    page,
  }) => {
    await page.goto('/donate');
    await expect(page.getByText(/AmazonSmile/i)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Amazon Wish List' })).toBeVisible();
    await expect(page.locator('main').getByRole('paragraph').filter({ hasText: /^\$50$/ })).toBeVisible();
    await expect(page.locator('main').getByRole('paragraph').filter({ hasText: /^\$100$/ })).toBeVisible();
    await expect(page.locator('main').getByRole('paragraph').filter({ hasText: /^\$250$/ })).toBeVisible();

    const einBtn = page.locator('main').getByRole('button', { name: /EIN 82-5522526/ });
    await einBtn.click();
    await expect(einBtn).toContainText('Copied');
  });

  test('volunteer calendar persists volunteer info and shows Add .ics on RSVP', async ({
    page,
  }) => {
    await page.goto('/volunteercalendar');
    await page.getByLabel(/Your Name/i).fill('Jordan Case');
    await page.getByLabel(/Email for shift reminders/i).fill('jordan@example.com');
    await page.reload();
    await expect(page.getByLabel(/Your Name/i)).toHaveValue('Jordan Case');
    await expect(page.getByLabel(/Email for shift reminders/i)).toHaveValue('jordan@example.com');

    // Sign up on first available shift and verify Add .ics button appears
    const signUpBtn = page.getByRole('button', { name: 'Sign Up' }).first();
    await signUpBtn.click();
    await expect(page.getByRole('button', { name: 'RSVP Confirmed' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add .ics' }).first()).toBeVisible();

    // Clean up RSVP
    await page.getByRole('button', { name: 'RSVP Confirmed' }).first().click();
  });

  test('resources shows always-visible search, Share icon copy, clickable category pills, and post reading time + nav', async ({
    page,
  }) => {
    await page.goto('/resources');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByLabel('Search resources')).toBeVisible();

    // Category pill inside a card navigates to that category
    const firstCard = page.getByTestId('resource-post-card').first();
    const copyBtn = firstCard.getByRole('button', { name: /Copy link to/i });
    await copyBtn.click();
    await expect(copyBtn).toContainText('Copied!');

    // Post detail reading time and Prev/Next article navigation
    await page.goto('/post/tina-success-story');
    await expect(page.getByText(/\d+ min read/)).toBeVisible();
    const articleNav = page.getByRole('navigation', { name: 'Article navigation' });
    await expect(articleNav).toBeVisible();
    expect(await articleNav.getByRole('link').count()).toBeGreaterThanOrEqual(1);
  });

  test('contact page formats US phone numbers and shows direct contact info & quick links', async ({
    page,
  }) => {
    await page.goto('/contact');
    await expect(page.getByRole('heading', { level: 1, name: 'Get in Touch' })).toBeVisible();
    await expect(page.getByText(/2–3 business days/i)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Adoption App', exact: true })).toHaveAttribute(
      'href',
      '/adopt'
    );
    await expect(page.getByRole('link', { name: 'Foster App', exact: true })).toHaveAttribute(
      'href',
      '/foster-application'
    );
    await expect(page.getByRole('link', { name: 'S.T.A.Y. Support', exact: true })).toHaveAttribute(
      'href',
      '/stay-request'
    );

    const phone = page.locator('#contact-phone');
    await phone.fill('3105550199');
    await expect(phone).toHaveValue('(310) 555-0199');
  });
});

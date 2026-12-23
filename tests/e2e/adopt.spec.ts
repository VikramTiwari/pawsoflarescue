import { test, expect } from '@playwright/test';

test.describe('Adopt Flow (Listings, Carousel, Lightbox, Detail, Process, Application)', () => {
  test('displays Mick Jagger and Lily & Scarlett with working carousels and zoom lightbox', async ({
    page,
  }) => {
    await page.goto('/adoptabledogs');

    await expect(page.getByTestId('dog-card-mick-jagger')).toBeVisible();
    await expect(page.getByTestId('dog-card-lily-&-scarlett')).toBeVisible();

    // Advance Mick Jagger carousel (full 9-photo gallery matching live site)
    const counter = page.getByTestId('carousel-counter-mick-jagger');
    await expect(counter).toContainText('1/9');
    await page.getByRole('button', { name: 'Next photo of MICK JAGGER' }).click({ force: true });
    await expect(counter).toContainText('2/9');
    await page.getByRole('button', { name: 'Previous photo of MICK JAGGER' }).click({ force: true });
    await expect(counter).toContainText('1/9');

    // Open lightbox zoom and navigate with keyboard arrows + Escape
    await page.getByRole('button', { name: /Press to zoom photo 1 of MICK JAGGER/i }).click();
    const dialog = page.getByRole('dialog', { name: 'MICK JAGGER photo gallery' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(dialog).toContainText('2 / 9');
    await page.keyboard.press('ArrowLeft');
    await expect(dialog).toContainText('1 / 9');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('dog detail pages load full bios and navigate between dogs', async ({ page }) => {
    await page.goto('/adoptabledogs');
    await page
      .getByTestId('dog-card-mick-jagger')
      .getByRole('link', { name: 'Learn More' })
      .click();

    await expect(page).toHaveURL(/\/adoptabledogs\/mick-jagger$/);
    await expect(page.getByRole('heading', { name: 'MICK JAGGER' })).toBeVisible();
    await expect(page.getByText(/world's most NOT NEEDY dog/i)).toBeVisible();

    await page.getByRole('link', { name: /Next: LILY & SCARLETT/i }).click();
    await expect(page).toHaveURL(/\/adoptabledogs\/lily-%26-scarlett$/);
    await expect(page.getByRole('heading', { name: 'LILY & SCARLETT' })).toBeVisible();
    await expect(page.getByText(/Miniature Pinscher duo/i)).toBeVisible();
  });

  test('learn-about-adoption page displays Why Adopt, 5 steps, and Virtual Volunteer banner', async ({
    page,
  }) => {
    await page.goto('/learn-about-adoption');
    await expect(page.getByRole('heading', { name: 'Why Adopt?' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How does it work?' })).toBeVisible();
    await expect(page.getByText('Send us your application')).toBeVisible();
    await expect(page.getByText('Official adoption')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Become a Virtual Volunteer' })).toHaveAttribute(
      'href',
      '/virtuallyvolunteer'
    );
  });

  test('adoption application enforces validation and navigates to thank-you page', async ({
    page,
  }) => {
    await page.goto('/adopt');
    await expect(page.getByRole('heading', { name: 'Adoption Application' })).toBeVisible();

    // Missing required fields
    await page.getByRole('button', { name: 'Submit Application' }).click();
    await expect(page.getByRole('alert')).toContainText('first and last name');

    await page.getByLabel('First Name *').fill('Alex');
    await page.getByLabel('Last Name *').fill('Rivera');
    await page.getByLabel('Email *').fill('alex@example.com');
    await page.getByLabel('Phone *').fill('310-555-0199');
    await page.getByLabel('City / Neighborhood').fill('Santa Monica, CA');
    await page.getByLabel('Which dog are you interested in?').selectOption('MICK JAGGER');

    // Selecting Rent reveals landlord consent requirement
    await page.getByRole('radio', { name: 'Rent' }).check();
    await page.getByLabel(/I am at least 21 years old/i).check();
    await page.getByLabel(/lifelong|time and money/i).check();
    await page.getByRole('button', { name: 'Submit Application' }).click();
    await expect(page.getByRole('alert')).toContainText('landlord consent');

    await page.getByLabel(/written consent of my landlord/i).check();
    await page.getByRole('button', { name: 'Submit Application' }).click();

    await expect(page).toHaveURL(/\/thankyou$/);
    await expect(page.getByRole('heading', { name: 'Thank You for Applying!' })).toBeVisible();
    await expect(page.getByText(/Thank you, Alex!/i)).toBeVisible();
    await expect(page.getByText(/MICK JAGGER/i)).toBeVisible();
  });
});

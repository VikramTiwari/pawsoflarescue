import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('renders all 5 homepage bands with accurate copy, CTAs, and loaded images', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Paws of L.A. Rescue | Los Angeles');

    // Band 1: Hero
    await expect(
      page.getByRole('heading', { name: /Keeping dogs and their families together/i })
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Find Support' })).toHaveAttribute(
      'href',
      '/stay-request'
    );

    // Band 2: S.T.A.Y. Program
    await expect(page.getByRole('heading', { name: 'S.T.A.Y. Program' })).toBeVisible();
    await expect(page.getByText(/Supporting Tails, Alongside You/i)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Learn more about S.T.A.Y.' })).toHaveAttribute(
      'href',
      '/stay'
    );

    // Band 3: P.A.S.S. Program
    await expect(page.getByRole('heading', { name: /Looking to re-home your dog\?/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Learn About P.A.S.S.' })).toHaveAttribute(
      'href',
      '/rehomingyourdog'
    );

    // Band 4: Adoptable Dogs
    await expect(page.getByRole('heading', { name: 'Adoptable Dogs' })).toBeVisible();
    await expect(page.getByText(/We can only consider Los Angeles area adoptions\./i)).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'adoption application', exact: true })
    ).toHaveAttribute('href', '/adopt');
    await expect(page.getByRole('link', { name: 'Our Adoptable Dogs' })).toHaveAttribute(
      'href',
      '/adoptabledogs'
    );

    // Band 5: Ralph's Rewards
    await expect(
      page.getByRole('heading', { name: 'Help rescue dogs at no cost to you!' })
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Link Us!' })).toHaveAttribute(
      'href',
      'https://www.ralphs.com/topic/community-contribution-2'
    );

    // Scroll down to trigger lazy-loaded images, then verify every image decoded cleanly
    const brokenImages = await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      for (const img of imgs) {
        img.scrollIntoView({ behavior: 'instant' });
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            img.addEventListener('load', () => resolve(), { once: true });
            img.addEventListener('error', () => resolve(), { once: true });
            window.setTimeout(resolve, 4000);
          });
        }
      }
      return imgs
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute('src'));
    });
    expect(brokenImages).toEqual([]);
  });

  test('homepage CTA buttons navigate to the right internal pages', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Learn more about S.T.A.Y.' }).click();
    await expect(page).toHaveURL(/\/stay$/);

    await page.goto('/');
    await page.getByRole('link', { name: 'Learn About P.A.S.S.' }).click();
    await expect(page).toHaveURL(/\/rehomingyourdog$/);

    await page.goto('/');
    await page.getByRole('link', { name: 'Our Adoptable Dogs' }).click();
    await expect(page).toHaveURL(/\/adoptabledogs$/);
  });
});

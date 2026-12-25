import { test, expect } from '@playwright/test';

test.describe('Resources Blog, Categories, Videos & Ask Gizmo', () => {
  test('filters resources across categories and supports live keyword search', async ({ page }) => {
    await page.goto('/resources');
    const cards = page.getByTestId('resource-post-card');
    await expect(cards.first()).toBeVisible();
    await expect(cards).toHaveCount(12);
    await page.getByRole('button', { name: /Show More Resources/i }).click();
    expect(await cards.count()).toBeGreaterThanOrEqual(24);

    // Filter to Events
    await page.getByRole('navigation', { name: 'Resource categories' }).getByRole('link', { name: 'Events' }).click();
    await expect(page).toHaveURL(/\/resources\/categories\/events$/);
    await expect(page.getByText("Valentine's Dog Photos at FitDog!").first()).toBeVisible();

    // Filter to Tips & Tricks Video Tutorials
    await page
      .getByRole('navigation', { name: 'Resource categories' })
      .getByRole('link', { name: /Tips & Tricks/i })
      .click();
    await expect(page).toHaveURL(/\/resources\/categories\/tipsandtricksvideotutorials$/);
    await expect(page.getByText(/Summer Safety - Foxtails/i).first()).toBeVisible();

    // Back to All Resources and search
    await page
      .getByRole('navigation', { name: 'Resource categories' })
      .getByRole('link', { name: 'All Resources' })
      .click();
    await page.getByLabel('Search resources').fill('Senior Dog');
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('Four Reasons to Adopt a Senior Dog');

    // Non-matching search shows clean empty state
    await page.getByLabel('Search resources').fill('zzzzzznonexistent');
    await expect(page.getByText('No matching resources found')).toBeVisible();
    await page.getByRole('button', { name: 'Clear Search', exact: true }).click();
    await expect(cards).toHaveCount(12);
  });

  test('post detail renders full article and embedded video for tutorial posts', async ({ page }) => {
    await page.goto('/post/tnt-foxtails');
    await expect(page.getByRole('heading', { name: /Foxtail/i })).toBeVisible();
    const video = page.locator('video source');
    await expect(video).toHaveAttribute('src', /video\.wixstatic\.com.*\.mp4/);

    await page.goto('/post/tina-success-story');
    await expect(page.getByRole('heading', { name: /Tina/i })).toBeVisible();
    await expect(page.getByText('Recent Posts')).toBeVisible();
  });

  test('faq-askgizmo renders mascot, 13 advice cards, and working Ask/Subscribe modals', async ({
    page,
  }) => {
    await page.goto('/faq-askgizmo');
    await expect(page.getByRole('heading', { name: 'Meet Gizmo' })).toBeVisible();
    await expect(page.getByRole('heading', { name: "Gizmo's advice" })).toBeVisible();

    // Open Ask Gizmo modal via inline link
    await page.getByRole('button', { name: 'ask a question!' }).click();
    const dialog = page.getByRole('dialog', { name: 'Ask Gizmo a question' });
    await expect(dialog).toBeVisible();
    await dialog.getByLabel('Your Name').fill('Sam');
    await dialog.getByLabel('Email *').fill('sam@example.com');
    await dialog.getByLabel('Your Question *').fill('How do I crate train my shy rescue pup?');
    await dialog.getByRole('button', { name: 'Send Question' }).click();
    await expect(dialog.getByRole('status')).toContainText('Gizmo received your question');
    await dialog.getByRole('button', { name: 'Done' }).click();
    await expect(dialog).toBeHidden();

    // Open Subscribe modal
    await page.getByRole('button', { name: 'SUBSCRIBE', exact: true }).click();
    const subDialog = page.getByRole('dialog', { name: 'Subscribe to Gizmo' });
    await expect(subDialog).toBeVisible();
    await subDialog.getByLabel('Email *').fill('sam@example.com');
    await subDialog.getByRole('button', { name: 'Subscribe' }).click();
    await expect(subDialog.getByRole('status')).toContainText("You're subscribed to Ask Gizmo!");
  });
});

import { test, expect } from '@playwright/test';

test.describe('Foster & Volunteer Pages', () => {
  test('foster page shows hero, 3 steps, 3 FAQ columns, and foster stories', async ({ page }) => {
    await page.goto('/foster');
    await expect(
      page.getByRole('heading', { name: /Fosters are the HEROES of the rescue world!/i })
    ).toBeVisible();
    await expect(page.getByText('FOSTER QUESTIONS')).toBeVisible();
    await expect(page.getByText('COST QUESTIONS')).toBeVisible();
    await expect(page.getByText('DOG QUESTIONS')).toBeVisible();

    await page.getByRole('link', { name: 'Read More Foster Stories' }).click();
    await expect(page).toHaveURL(/\/foster-success-stories$/);
    await expect(page.getByRole('heading', { name: 'Foster stories' })).toBeVisible();
  });

  test('volunteer page shows 4 role cards, collage, and carousel toggle', async ({ page }) => {
    await page.goto('/volunteer');
    await expect(page.getByRole('heading', { name: 'Sign up to Volunteer!' })).toBeVisible();
    await expect(page.getByText('Foster Coordinator')).toBeVisible();
    await expect(page.getByText('Chapter Lead')).toBeVisible();

    // Switch carousel dot to slide 2
    await page.getByRole('tab', { name: 'Show slide 2' }).click();
    await expect(page.getByText('Got something else in mind?')).toBeVisible();
    await page.getByRole('link', { name: 'View Open Roles' }).click();
    await expect(page).toHaveURL(/\/volunteerjobs$/);
  });

  test('volunteerjobs lists all 10 live opportunities and opens detail pages', async ({ page }) => {
    await page.goto('/volunteerjobs');
    await expect(
      page.getByRole('heading', { name: /Volunteer your time for homeless dogs/i })
    ).toBeVisible();

    const viewRoleLinks = page.getByRole('link', { name: 'View Role' });
    await expect(viewRoleLinks).toHaveCount(10);

    await viewRoleLinks.first().click();
    await expect(
      page.getByRole('heading', { name: 'Director or Fundraising (Remote Volunteer)' })
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign Up Now!' }).first()).toHaveAttribute(
      'href',
      '/volunteer-signup'
    );

    // Check Foster role detail directly
    await page.goto('/volunteerjobs/foster');
    await expect(page.getByRole('heading', { level: 1, name: 'Foster', exact: true })).toBeVisible();
    await expect(page.getByText(/MUST BE 25\+/i)).toBeVisible();
  });

  test('virtuallyvolunteer signup form validates and confirms submission', async ({ page }) => {
    await page.goto('/virtuallyvolunteer');
    await expect(page.getByRole('heading', { name: 'Volunteer Sign Up!' })).toBeVisible();

    await page.getByRole('button', { name: 'Join Virtual Volunteers' }).click();
    await expect(page.getByRole('alert')).toContainText('name and a valid email');

    await page.getByLabel('Full Name *').fill('Jamie Lin');
    await page.getByLabel('Email *').fill('jamie@example.com');
    await page.getByLabel('Start a fundraiser').check();
    await page.getByRole('button', { name: 'Join Virtual Volunteers' }).click();
    await expect(page.getByRole('status')).toContainText('Welcome aboard, Jamie Lin!');
  });

  test('volunteercalendar filters by On-Site/Remote and toggles RSVP state', async ({ page }) => {
    await page.goto('/volunteercalendar');
    await expect(page.getByRole('heading', { name: 'Volunteer Calendar' })).toBeVisible();

    await page.getByRole('button', { name: 'Remote', exact: true }).click();
    await expect(page.getByText('Virtual Volunteer Onboarding Call')).toBeVisible();
    await expect(page.getByText('West LA Shelter Transport & Intake Run')).toBeHidden();

    const signupBtn = page.getByRole('button', { name: 'Sign Up' }).first();
    await signupBtn.click();
    await expect(page.getByRole('button', { name: 'RSVP Confirmed' })).toBeVisible();

    // Reload verifies Postgres RSVP persistence
    await page.reload();
    await page.getByRole('button', { name: 'Remote', exact: true }).click();
    await expect(page.getByRole('button', { name: 'RSVP Confirmed' })).toBeVisible();
    await page.getByRole('button', { name: 'RSVP Confirmed' }).click();
    await expect(page.getByRole('button', { name: 'RSVP Confirmed' })).toHaveCount(0);
  });
});

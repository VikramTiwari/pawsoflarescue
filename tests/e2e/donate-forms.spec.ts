import { test, expect } from '@playwright/test';

test.describe('Donations & Form Workflows', () => {
  test('donate page main & monthly Donorbox widgets handle full multi-step pledge flow', async ({
    page,
  }) => {
    await page.goto('/donate');
    await expect(page.getByRole('heading', { name: 'EVERY CENT COUNTS!' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'GIVE MONTHLY' })).toBeVisible();
    await expect(page.getByText('HELP AT NO COST TO YOU')).toBeVisible();
    await expect(page.getByText('Where does your money go?')).toBeVisible();

    const mainWidget = page.getByTestId('donorbox-widget-main');
    await mainWidget.getByRole('tab', { name: 'Monthly' }).click();
    await mainWidget.getByRole('button', { name: '$100' }).click();
    await mainWidget.getByLabel('Custom Amount').fill('75');
    await mainWidget.getByLabel(/Dedicate my donation/i).check();
    await mainWidget.getByLabel("Honoree's name").fill('Buddy');
    await mainWidget.getByLabel('Write us a comment').check();
    await mainWidget.getByLabel('Donation comment').fill('Keep saving pups!');
    await mainWidget.getByRole('button', { name: 'Next' }).click();

    await mainWidget.getByLabel('First Name *').fill('Taylor');
    await mainWidget.getByLabel('Last Name *').fill('Kim');
    await mainWidget.getByLabel('Email *').fill('taylor@example.com');
    await mainWidget.getByRole('button', { name: 'Complete Pledge ($75)' }).click();

    await expect(mainWidget.getByRole('status')).toContainText('Thank you, Taylor!');
    await expect(mainWidget.getByRole('status')).toContainText('$75.00');
    await expect(mainWidget.getByRole('status')).toContainText('monthly');

    // Monthly widget check
    const monthlyWidget = page.getByTestId('donorbox-widget-monthly');
    await monthlyWidget.getByRole('button', { name: '$25' }).click();
    await monthlyWidget.getByRole('button', { name: 'Next' }).click();
    await expect(monthlyWidget.getByText('$25.00')).toBeVisible();
  });

  test('contact form validates email and submits cleanly', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.getByRole('heading', { name: 'Get in Touch' })).toBeVisible();
    await expect(page.locator('main').getByRole('link', { name: '310-845-6418' })).toBeVisible();

    await page.getByRole('button', { name: 'SUBMIT' }).click();
    await expect(page.getByRole('alert')).toContainText('valid email');

    await page.getByLabel('First Name').fill('Morgan');
    await page.getByLabel('Last Name').fill('Lee');
    await page.getByLabel('Email *').fill('morgan@example.com');
    await page.getByLabel('Phone').fill('310-555-0123');
    await page.getByLabel('Volunteer Areas of Interest:').fill('Foster Care');
    await page.getByLabel('Message:').fill('Would love to help out this month!');
    await page.getByRole('button', { name: 'SUBMIT' }).click();

    await expect(page.getByRole('status')).toContainText('Thanks for submitting!');
  });

  test('newslettersignup enforces privacy opt-in and confirms subscription', async ({ page }) => {
    await page.goto('/newslettersignup');
    await expect(page.getByRole('heading', { name: 'NEVER MISS A PUPDATE!' })).toBeVisible();

    await page.getByLabel('Email Address *').fill('pupfan@example.com');
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByRole('alert')).toContainText('agree to receive email updates');

    await page.getByLabel(/By checking you agree/i).check();
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByRole('status')).toContainText('Thank you for subscribing!');
  });

  test('birthdayfundraiser validates and saves birthday pledge', async ({ page }) => {
    await page.goto('/birthdayfundraiser');
    await page.getByLabel('Full Name *').fill('Casey');
    await page.getByLabel('Email *').fill('casey@example.com');
    await page.getByLabel('Birthday *').fill('1995-07-15');
    await page.getByRole('button', { name: 'Pledge My Birthday' }).click();
    await expect(page.getByRole('status')).toContainText("We've got your birthday saved!");
  });
});

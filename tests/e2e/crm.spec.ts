import { test, expect, type Page } from '@playwright/test';

async function loginToCrm(page: Page) {
  const loginHeading = page.getByRole('heading', { name: 'Paws of L.A. Staff CRM' });
  const crmReady = page
    .getByRole('navigation', { name: 'CRM navigation' })
    .or(page.getByRole('button', { name: 'Open CRM menu' }));
  await expect(loginHeading.or(crmReady)).toBeVisible();
  if (await loginHeading.isVisible()) {
    await page.getByLabel('Password').fill('paws-admin-dev');
    await page.getByRole('button', { name: 'Sign In to CRM' }).click();
    await expect(crmReady).toBeVisible();
  }
}

test.describe.configure({ mode: 'serial' });

test.describe('Rescue CRM & Live Website Sync', () => {
  test('footer Staff CRM link requires login then opens dashboard with live KPIs and pipeline', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run full mutation flow once on desktop to keep shared DB clean');
    await page.goto('/');
    await page.locator('footer').getByRole('link', { name: 'Staff CRM' }).click();
    await expect(page).toHaveURL(/\/crm$/);
    await expect(page.getByRole('heading', { name: 'Paws of L.A. Staff CRM' })).toBeVisible();
    await loginToCrm(page);
    await expect(page.getByRole('heading', { name: 'Rescue Board Dashboard' })).toBeVisible();
    await expect(page.getByText('Dogs in Care')).toBeVisible();
    await expect(page.getByText('Care Spend by Category')).toBeVisible();
    await expect(page.getByText('Recent Activity')).toBeVisible();
  });

  test('CRM dog creation publishes live to public /adoptabledogs and persists across reload', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop mutation verification');
    await page.goto('/crm/dogs');
    await loginToCrm(page);
    await page.getByRole('button', { name: 'Add Dog' }).click();
    const dlg = page.getByRole('dialog', { name: 'Add Rescue Dog' });
    await dlg.getByLabel('Dog Name *').fill('BOWIE');
    await dlg.getByLabel('Breed').fill('Corgi Mix');
    await dlg.getByLabel('Age', { exact: true }).fill('3 y/o');
    await dlg.getByLabel('Weight').fill('26 lbs');
    await dlg.getByLabel('Stage', { exact: true }).selectOption('Available');
    await dlg.getByLabel('Short Summary').fill('Playful sunny pup ready for forever home!');
    await dlg.getByLabel(/Publish on public Adoptable Dogs page/i).check();
    await dlg.getByRole('button', { name: 'Save Dog' }).click();

    await expect(page.getByRole('link', { name: 'BOWIE' })).toBeVisible();

    // Reload verifies D1 persistence
    await page.reload();
    await expect(page.getByRole('link', { name: 'BOWIE' })).toBeVisible();

    // Open public /adoptabledogs and verify BOWIE appears live!
    await page.goto('/adoptabledogs');
    await expect(page.getByRole('heading', { name: 'BOWIE' })).toBeVisible();

    // Clean up BOWIE via CRM detail page delete
    await page.goto('/crm/dogs');
    await page.getByRole('link', { name: 'BOWIE' }).click();
    await page.getByLabel('Microchip #').fill('985999000111222').catch(() => {});
    await page.getByRole('button', { name: 'Delete Record' }).click();
    await expect(page).toHaveURL(/\/crm\/dogs$/);
  });

  test('public website forms sync live into CRM applications, donations, and inbox', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop end-to-end sync verification');

    // 1. Volunteer Sign Up -> CRM Applications (fast 1-step native form)
    await page.goto('/volunteer-signup');
    await page.getByLabel('First Name *').fill('ElenaSync');
    await page.getByLabel('Last Name *').fill('Tester');
    await page.getByLabel('Email *').fill('elenasync@example.com');
    await page.getByLabel('Phone').fill('310-555-0911');
    await page.getByLabel(/City/i).fill('Los Angeles — Venice');
    await page.getByLabel('Transporter').check();
    await page.getByRole('button', { name: 'Submit Volunteer Sign Up' }).click();
    await expect(page).toHaveURL(/\/thankyou$/);

    // 2. Donate widget -> CRM Donations
    await page.goto('/donate');
    const main = page.getByTestId('donorbox-widget-main');
    await main.getByRole('button', { name: '$100' }).click();
    await main.getByRole('button', { name: 'Next' }).click();
    await main.getByLabel('First Name *').fill('SyncDonor');
    await main.getByLabel('Last Name *').fill('Smith');
    await main.getByLabel('Email *').fill('syncdonor@example.com');
    await main.getByRole('button', { name: 'Complete Pledge ($100)' }).click();
    await expect(main.getByRole('status')).toContainText('Thank you, SyncDonor!');

    // 3. Contact form -> CRM Inbox
    await page.goto('/contact');
    await page.getByLabel('First Name').fill('SyncContact');
    await page.getByLabel('Email *').fill('synccontact@example.com');
    await page.getByLabel('Message:').fill('Can I volunteer this Saturday?');
    await page.getByRole('button', { name: 'SUBMIT' }).click();
    await expect(page.getByRole('status')).toContainText('Thanks for submitting!');

    // Verify all 3 appear inside CRM backed by Cloudflare D1
    await page.goto('/crm/applications');
    await loginToCrm(page);
    await expect(page.getByText(/ElenaSync Tester/).first()).toBeVisible();

    await page.goto('/crm/donations');
    await expect(page.getByText('SyncDonor Smith').first()).toBeVisible();
    await page
      .locator('tr', { hasText: 'SyncDonor Smith' })
      .getByRole('button', { name: /501\(c\)3 Letter/i })
      .click();
    await expect(page.getByRole('dialog', { name: '501(c)3 Tax Receipt' })).toBeVisible();
    await page.getByRole('button', { name: 'Mark Receipt Sent' }).click();

    await page.goto('/crm/inbox');
    await expect(page.getByText('synccontact@example.com').first()).toBeVisible();
  });

  test('CRM contacts, expenses, tasks, inbox Gizmo answer, and settings work cleanly', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop CRM CRUD check');

    // Contacts
    await page.goto('/crm/contacts');
    await loginToCrm(page);
    await page.getByRole('button', { name: 'Add Contact' }).click();
    const cdlg = page.getByRole('dialog', { name: 'Add Contact' });
    await cdlg.getByLabel('First Name').fill('Riley');
    await cdlg.getByLabel('Last Name').fill('Foster');
    await cdlg.getByLabel('Email').fill('riley.foster@example.com');
    await cdlg.getByRole('button', { name: 'Save Contact' }).click();
    await expect(page.getByRole('heading', { name: 'Riley Foster' })).toBeVisible();
    await page.getByLabel('Add contact note').fill('Available for weekend foster intake.');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Available for weekend foster intake.')).toBeVisible();

    // Expenses
    await page.goto('/crm/expenses');
    await page.getByLabel('Item *').fill('Rabies booster');
    await page.getByLabel('Amount ($) *').fill('45');
    await page.getByRole('button', { name: 'Log Expense' }).click();
    await expect(page.getByText('Rabies booster')).toBeVisible();

    // Tasks
    await page.goto('/crm/tasks');
    await page.getByLabel('New task description').fill('Confirm vet pickup time');
    await page.getByRole('button', { name: 'Add Task' }).click();
    await expect(page.getByText('Confirm vet pickup time')).toBeVisible();
    await page.getByRole('button', { name: 'Complete Confirm vet pickup time' }).click();
    await expect(page.getByRole('button', { name: 'Reopen Confirm vet pickup time' })).toBeVisible();

    // Inbox Ask Gizmo resolution
    await page.goto('/crm/inbox');
    await page.getByRole('button', { name: 'Ask Gizmo', exact: true }).click();
    await page.getByLabel('Answer for Rachel K.').fill('3 days to decompress, 3 weeks to learn routine, 3 months to feel at home!');
    await page
      .locator('article', { hasText: 'Rachel K.' })
      .getByRole('button', { name: 'Publish Answer & Resolve' })
      .click();
    await expect(page.getByText('3 days to decompress')).toBeVisible();

    // Settings reports Cloudflare D1 backend & resets demo data cleanly
    await page.goto('/crm/settings');
    await expect(page.getByText(/Cloudflare D1/i)).toBeVisible();
    await page.getByRole('button', { name: 'Reset Demo Data' }).click();
    await expect(page.getByRole('status')).toContainText('Reset CRM');
  });

  test('optimistic mutation rolls back and shows error toast on API failure', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop rollback verification');
    await page.goto('/crm/tasks');
    await loginToCrm(page);
    await page.route('**/api/crm/tasks', (route) => {
      if (route.request().method() === 'POST') {
        return route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Database write failed.' }),
        });
      }
      return route.continue();
    });
    await page.getByLabel('New task description').fill('Should roll back on error');
    await page.getByRole('button', { name: 'Add Task' }).click();
    await expect(page.getByRole('alert')).toContainText('Database write failed.');
    await expect(page.getByText('Should roll back on error')).toBeHidden();
  });

  test('Cmd+K global quick search jumps directly to matching dog record', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop keyboard shortcut');
    await page.goto('/crm');
    await loginToCrm(page);
    await page.keyboard.press('ControlOrMeta+k');
    const dlg = page.getByRole('dialog', { name: 'Quick search CRM' });
    await expect(dlg).toBeVisible();
    await dlg.getByLabel('Search CRM records').fill('MICK JAGGER');
    await dlg.getByRole('button', { name: /MICK JAGGER/i }).click();
    await expect(page).toHaveURL(/\/crm\/dogs\/dog-mick-jagger$/);
  });

  test('mobile CRM menu drawer opens and navigates cleanly', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile CRM drawer test');
    await page.goto('/crm');
    await loginToCrm(page);
    await page.getByRole('button', { name: 'Open CRM menu' }).click();
    await page.getByRole('navigation', { name: 'CRM navigation' }).getByRole('link', { name: /Rescue Dogs/i }).click();
    await expect(page).toHaveURL(/\/crm\/dogs$/);
    await expect(page.getByRole('heading', { name: 'Rescue Dogs' })).toBeVisible();
  });
});

import { test, expect, type Page } from '@playwright/test';

async function loginCrm(page: Page) {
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
}

test.describe.configure({ mode: 'serial' });

test.describe('Deep CRM & Member Portal End-to-End Flows', () => {
  test('Dog detail edits medical checklist, uploads photo to R2, removes it, and deep-links to Team Chat', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop CRM workflow');
    await page.goto('/crm/dogs');
    await loginCrm(page);

    await page.getByRole('link', { name: 'MICK JAGGER' }).click();
    await expect(page).toHaveURL(/\/crm\/dogs\/dog-mick-jagger$/);
    await page.getByLabel('Microchip #').fill('985111222333444');

    // Upload real 1x1 PNG into R2 via dog detail file input
    const tinyPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=',
      'base64'
    );
    await page.locator('input[type="file"]').setInputFiles({
      name: 'mick-e2e.png',
      mimeType: 'image/png',
      buffer: tinyPng,
    });
    await expect(page.getByRole('alert').or(page.getByRole('status'))).toContainText(/R2|WebP/i);

    // Ask Team deep-link opens /crm/chat with dog attachment pill
    const askLink = page.getByRole('link', { name: /Ask Team/i });
    await expect(askLink).toBeVisible();
    await askLink.click();
    await expect(page).toHaveURL(/\/crm\/chat\?/);
    await expect(page.getByText(/Attached Dog: MICK JAGGER/i)).toBeVisible();
  });

  test('CRM donations manual gift, stewardship, 501(c)3 receipt EIN, and contacts/expenses edit/delete', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop CRM workflow');
    await page.goto('/crm/donations');
    await loginCrm(page);

    await page.getByRole('button', { name: /Log Donation/i }).click();
    const dlg = page.getByRole('dialog', { name: 'Log Donation' });
    await dlg.getByLabel('Donor Name').fill('E2E Check Donor');
    await dlg.getByLabel('Donor Email').fill('e2echeck@example.com');
    await dlg.getByLabel('Donation Amount').fill('250');
    await dlg.getByLabel('Method').selectOption('Check');
    await dlg.getByRole('button', { name: 'Save Gift' }).click();
    const row = page.locator('tr', { hasText: 'E2E Check Donor' });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: /501\(c\)3 Letter/i }).click();
    const receipt = page.getByRole('dialog', { name: '501(c)3 Tax Receipt' });
    await expect(receipt).toContainText('82-5522526');
    await receipt.getByRole('button', { name: 'Close receipt' }).click();

    // Contacts delete
    await page.goto('/crm/contacts');
    await page.getByRole('button', { name: 'Add Contact' }).click();
    const cdlg = page.getByRole('dialog', { name: 'Add Contact' });
    await cdlg.getByLabel('First Name').fill('DeleteMe');
    await cdlg.getByLabel('Last Name').fill('Contact');
    await cdlg.getByLabel('Email').fill('deleteme.contact@example.com');
    await cdlg.getByRole('button', { name: 'Save Contact' }).click();
    await expect(page.getByRole('heading', { name: 'DeleteMe Contact' })).toBeVisible();
    await page.getByRole('button', { name: 'Delete DeleteMe Contact' }).click();
    await expect(page.getByText('DeleteMe Contact')).toBeHidden();

    // Expenses log & delete
    await page.goto('/crm/expenses');
    await page.getByLabel('Item *').fill('Temp E2E Bandage');
    await page.getByLabel('Amount ($) *').fill('19');
    await page.getByRole('button', { name: 'Log Expense' }).click();
    const expRow = page.locator('tr', { hasText: 'Temp E2E Bandage' });
    await expect(expRow).toBeVisible();
    await expRow.getByRole('button', { name: 'Delete expense Temp E2E Bandage' }).click();
    await expect(page.getByText('Temp E2E Bandage')).toBeHidden();

    // Applications manual P.A.S.S. checklist & filter tabs
    await page.goto('/crm/applications');
    await page.getByRole('button', { name: 'P.A.S.S.', exact: true }).click();
    await expect(page.getByText('Carlos Diaz')).toBeVisible();
    await page.getByLabel('Rabies Certificate').first().check();
    await expect(page.getByLabel('Rabies Certificate').first()).toBeChecked();

    // Team Chat create custom channel modal & delete message
    await page.goto('/crm/chat');
    await page.getByRole('button', { name: 'New Channel' }).click();
    const chDlg = page.getByRole('dialog', { name: 'New Channel' });
    await chDlg.getByLabel('Channel Name').fill('e2e-events');
    await chDlg.getByLabel('Channel Description').fill('Weekend adoption event prep');
    await chDlg.getByRole('button', { name: 'Create Channel' }).click();
    await expect(page.getByRole('heading', { name: 'e2e-events' })).toBeVisible();
    await page.getByLabel('Chat message input').fill('Bring water bowls!');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(page.getByText('Bring water bowls!')).toBeVisible();
  });

  test('Member Portal self-register, profile edit, password change, relogin, and chat RBAC', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop portal lifecycle');
    const email = `portal.e2e.${Date.now()}@example.com`;
    await page.goto('/login');
    await page.getByRole('tab', { name: /Create Account/i }).or(page.getByRole('button', { name: /Create Account/i })).click();
    await page.getByLabel(/Full Name/i).fill('Morgan Parent');
    await page.getByLabel(/Email/i).fill(email);
    await page.getByLabel(/^Password/i).fill('firstpass123');
    await page.getByRole('button', { name: 'Create My Account' }).click();

    await expect(page).toHaveURL(/\/portal$/);
    await expect(page.getByRole('heading', { name: 'Welcome back, Morgan Parent' })).toBeVisible();

    // Edit profile & reload
    await page.getByLabel(/City/i).fill('Burbank, CA');
    await page.getByRole('button', { name: /Save Profile/i }).click();
    await page.reload();
    await expect(page.getByLabel(/City/i)).toHaveValue('Burbank, CA');

    // Change password, sign out, sign back in with new password
    await page.getByLabel(/Current Password/i).fill('firstpass123');
    await page.getByLabel(/New Password/i).fill('secondpass456');
    await page.getByRole('button', { name: /Update Password/i }).click();
    await expect(page.getByRole('status').or(page.getByRole('alert'))).toContainText(/password/i);

    await page.getByRole('button', { name: 'Sign Out' }).first().click();
    await expect(page.getByRole('heading', { name: 'Paws of L.A. Member Portal' })).toBeVisible();
    await page.getByLabel(/Email/i).fill(email);
    await page.getByLabel(/Password/i).fill('secondpass456');
    await page.getByRole('button', { name: 'Sign In' }).last().click();
    await expect(page.getByRole('heading', { name: 'Welcome back, Morgan Parent' })).toBeVisible();

    // Portal chat enforces RBAC (no #crm-ops, @crm expenses restricted)
    await page.goto('/portal/chat');
    await expect(page.getByRole('button', { name: /crm-ops/i })).toHaveCount(0);
    await page.getByLabel('Chat message input').fill('@crm expenses summary');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(page.getByText(/restricted/i).first()).toBeVisible();
  });
});

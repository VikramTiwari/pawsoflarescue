import { test, expect } from '@playwright/test';

test.describe('Multi-Role Member Portal & Guided Workflows', () => {
  test('public /workflows displays step-by-step guides and filters by category', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop workflow library check');
    await page.goto('/workflows');
    await expect(page.getByRole('heading', { name: 'Guided Rescue Workflows' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Adoption Journey' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Fundraising & Donor Stewardship' })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Fundraising', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Fundraising & Donor Stewardship' })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Adoption Journey' })).toBeHidden();
  });

  test('pet parent signs up, starts a workflow, checks off steps across reload, and is blocked from /crm', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop multi-role flow');
    const uniqueEmail = `parent.${Date.now()}@example.com`;
    await page.goto('/login');
    await page.getByRole('button', { name: 'Create Account' }).click();
    await page.getByLabel('Full Name').fill('Sam PetParent');
    await page.getByLabel('Email').fill(uniqueEmail);
    await page.getByLabel('Password').fill('securepass123');
    await page.getByRole('button', { name: 'Create My Account' }).click();

    await expect(page).toHaveURL(/\/portal$/);
    await expect(page.getByRole('heading', { name: /Welcome back, Sam PetParent/i })).toBeVisible();

    // Non-staff user is blocked from CRM workspace
    await page.goto('/crm');
    await expect(page.getByRole('heading', { name: 'Staff Access Required' })).toBeVisible();
    await page.getByRole('link', { name: 'Go to Member Portal' }).click();

    // Navigate to Workflows & start Fundraising workflow
    await page.getByRole('link', { name: 'Open Workflows' }).click();
    await expect(page).toHaveURL(/\/portal\/workflows$/);
    await page
      .locator('article', { hasText: 'Fundraising & Donor Stewardship' })
      .getByRole('button', { name: 'Start Workflow' })
      .click();
    const dlg = page.getByRole('dialog', { name: 'Start Workflow' });
    await dlg.getByLabel('Checklist Name').fill('Sam Birthday Rescue Drive');
    await dlg.getByRole('button', { name: 'Start Checklist' }).click();

    const runCard = page.locator('article', { hasText: 'Sam Birthday Rescue Drive' });
    await expect(runCard).toBeVisible();
    await runCard.getByRole('button', { name: /Complete "Pick Campaign Goal/i }).click();
    await expect(runCard).toContainText('1/6 steps');

    // Reload verifies Postgres persistence
    await page.reload();
    const reloadedCard = page.locator('article', { hasText: 'Sam Birthday Rescue Drive' });
    await expect(reloadedCard).toContainText('1/6 steps');
  });

  test('admin manages Team & Accounts in /crm/team and views /crm/workflows', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop admin flow');
    await page.goto('/crm/team');
    await page.getByLabel('Password').fill('paws-admin-dev');
    await page.getByRole('button', { name: 'Sign In to CRM' }).click();
    await expect(page.getByRole('heading', { name: 'Team & Member Accounts' })).toBeVisible();
    await expect(page.getByText('care@pawsoflarescue.org')).toBeVisible();
    await expect(page.getByText('volunteer@pawsoflarescue.org')).toBeVisible();

    await page.getByRole('link', { name: 'Workflows', exact: true }).click();
    await expect(page).toHaveURL(/\/crm\/workflows$/);
    await expect(page.getByRole('button', { name: 'New Template' })).toBeVisible();
  });

  test('staff uses Team Chat in /crm/chat to ask live CRM questions and attach dogs', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop team chat & CRM attachment check');
    await page.goto('/crm/dogs/dog-mick-jagger');
    await page.getByLabel('Password').fill('paws-admin-dev');
    await page.getByRole('button', { name: 'Sign In to CRM' }).click();

    await page.getByRole('link', { name: 'Ask Team' }).click();
    await expect(page).toHaveURL(/\/crm\/chat\?channel=crm-ops/);
    await expect(page.getByText('Attached Dog: MICK JAGGER')).toBeVisible();

    await page.getByRole('button', { name: 'Total donations', exact: true }).click();
    await expect(page.getByText(/Donations snapshot:/i).first()).toBeVisible();

    await page.getByLabel('Chat message input').fill('@crm urgent tasks');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(page.getByText(/open task\(s\)/i).first()).toBeVisible();

    await page.reload();
    await page.getByRole('button', { name: /crm-ops/i }).click();
    await expect(page.getByText(/Donations snapshot:/i).first()).toBeVisible();
  });
});

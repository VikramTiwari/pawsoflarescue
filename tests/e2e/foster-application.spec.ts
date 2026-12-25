import { test, expect } from '@playwright/test';

test.describe('Native Foster Application & CRM Sync', () => {
  test('foster CTAs navigate natively and full 6-step application syncs rich data into CRM', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Full 6-step CRM sync runs once on desktop');

    // Verify /foster button opens native form (not Google Forms)
    await page.goto('/foster');
    await page.getByRole('link', { name: 'FOSTER APPLICATION' }).first().click();
    await expect(page).toHaveURL(/\/foster-application$/);
    await expect(
      page.getByRole('heading', { name: 'Foster Application & Agreement' })
    ).toBeVisible();

    // Validation blocks blank advance and highlights missing fields inline
    await page.getByRole('button', { name: /Continue to Match/i }).click();
    await expect(page.getByText(/required answers remaining/i)).toBeVisible();

    // Step 1: About You (with Foster-to-Adopt & <25 live hint checks)
    await page.getByLabel(/First Name \(Primary Caregiver\)/i).fill('Maya');
    await page.getByLabel(/Last Name \(Primary Caregiver\)/i).fill('FosterNative');
    await page.getByLabel('Email Address *').fill('maya.fosternative@example.com');
    await page.getByLabel(/Cell Phone/i).fill('310-555-0144');
    await page.getByLabel(/Up until what time of night/i).fill('8:30 PM');
    await page.getByLabel(/Date of Birth/i).fill('2008-01-15');
    await expect(page.getByText(/must be 25\+/i)).toBeVisible();
    await page.getByLabel(/Date of Birth/i).fill('1990-05-10');
    await page.getByLabel(/Street Address/i).fill('1234 Ocean Ave');
    await page.getByLabel('City *').fill('Santa Monica');
    await page.getByLabel('State *').selectOption('CA');
    await page.getByLabel(/ZIP Code/i).fill('90401');
    await page.getByLabel(/social media/i).fill('Instagram @mayalovesdogs');
    await page.getByLabel(/I plan to Foster to Adopt/i).check();
    await expect(page.getByRole('link', { name: 'Go to Adoption Application' })).toBeVisible();
    await page.getByLabel(/I plan to Foster to Adopt/i).uncheck();
    await page.getByLabel('Yes', { exact: true }).first().check();
    await page.getByLabel(/why you want to foster/i).fill('Want to save a shelter pup!');
    await page
      .getByRole('group', { name: /discussed fostering with all members/i })
      .getByLabel('Yes')
      .check();
    await page.getByLabel(/Who would be the primary caregiver/i).fill('Maya FosterNative');

    // Draft survives reload!
    await page.reload();
    await expect(page.getByLabel('Email Address *')).toHaveValue('maya.fosternative@example.com');
    await page.getByRole('button', { name: /Continue to Match/i }).click();

    // Step 2: Match & Experience (Puppy conditional check)
    await expect(
      page.getByRole('heading', { name: 'Foster Match & Experience' })
    ).toBeVisible();
    await page.getByLabel('Intermediate', { exact: true }).check();
    await page.getByLabel('Basic Obedience').check();
    await page.getByLabel(/neglected or abused dog/i).fill('Volunteered with shy shelter dogs.');
    await page.getByLabel(/Puppy: approx/i).check();
    await expect(page.getByText(/Since you are considering a puppy/i)).toBeVisible();
    await page.getByRole('group', { name: /considering a puppy/i }).getByLabel('Yes').check();
    await page.getByLabel(/Medium: 15 - 35 pounds/i).check();
    await page.getByLabel(/Intermediate \(2-3 long walks/i).check();
    await page.getByLabel(/Up to 30 days/i).check();
    await page.getByRole('button', { name: /Continue to Home/i }).click();

    // Step 3: Home & Household (Rent conditional check)
    await expect(page.getByRole('heading', { name: 'Home & Household' })).toBeVisible();
    await page.getByLabel(/hours a week do you work/i).fill('40 hrs/wk WFH');
    await page.getByLabel('Apartment', { exact: true }).check();
    await page.getByRole('group', { name: /Do you own or rent/i }).getByLabel('Rent').check();
    await expect(page.getByLabel(/Landlord's contact information/i)).toBeVisible();
    await page.getByRole('group', { name: /landlord given approval/i }).getByLabel('Yes').check();
    await page.getByLabel(/Landlord's contact information/i).fill('Alex Landlord 310-555-0199');
    await page.getByRole('group', { name: /insurance policy/i }).getByLabel('Yes').check();
    await page.getByLabel(/Name of insurance company/i).fill('Lemonade');
    await page.getByLabel('Live Alone', { exact: true }).check();
    await page.getByLabel(/Do children visit/i).fill('No');
    await page.getByLabel(/without supervision/i).fill('16');
    await page.getByLabel(/allergies/i).fill('None');
    await page.getByRole('group', { name: /US citizen/i }).getByLabel('Yes').check();
    await page.getByLabel(/moving or traveling/i).fill('No moves or travel planned.');
    await page.getByRole('button', { name: /Continue to Pets & Vet/i }).click();

    // Step 4: Current Pets & Vet (No pets skips vet records!)
    await expect(page.getByRole('heading', { name: 'Current Pets & Vet Care' })).toBeVisible();
    await page.getByRole('group', { name: /currently have any companion animals/i }).getByLabel('No').check();
    await expect(page.getByLabel(/Which vet do your animals go to/i)).toBeHidden();
    await page.getByLabel(/ever walked a dog off-leash/i).fill('No');
    await page.getByLabel(/on-leash or off-leash/i).fill('Always on-leash in LA.');
    await page.getByLabel(/meet the dog at a scheduled appointment/i).fill('Yes');
    await page.getByRole('button', { name: /Continue to Safety/i }).click();

    // Step 5: Yard, Safety & Routine (No yard skips fence/pool questions!)
    await expect(
      page.getByRole('heading', { name: 'Yard, Safety & Daily Routine' })
    ).toBeVisible();
    await page.getByLabel('No yard', { exact: true }).check();
    await expect(page.getByLabel(/fence type/i)).toBeHidden();
    await page.getByRole('group', { name: /poisons/i }).getByLabel('No').check();
    await page.getByLabel(/someone home during the day/i).fill('Yes, Maya (WFH)');
    await page.getByLabel(/Hours a day the dog will be alone/i).fill('2 hours');
    await page.getByLabel(/Describe the area where the dog will be left alone/i).fill('Living room');
    await page.getByLabel(/Off-limits rooms when you ARE home/i).fill('None');
    await page.getByLabel(/Off-limits rooms when you ARE NOT home/i).fill('Bedroom');
    await page.getByRole('group', { name: /allowed on the furniture/i }).getByLabel('Yes').check();
    await page.getByLabel(/exercising your foster dog/i).fill('2 brisk beach walks daily');
    await page.getByLabel(/sleep at night/i).fill('Dog bed next to my bed');
    await page.getByLabel('Call the rescue for help').check();
    await page.getByLabel('Replace with proper toy').check();
    await page.getByLabel(/not be acceptable/i).fill('Severe unprovoked biting');
    await page.getByLabel(/prompt you to return/i).fill('Only a safety emergency');
    await page.getByLabel(/difficulties with your landlord/i).fill('Contact rescue immediately');
    await page.getByLabel(/another rescue group/i).fill('No');
    await page.getByRole('button', { name: /Continue to Agreement/i }).click();

    // Step 6: Legal Agreement & E-Signature
    await expect(
      page.getByRole('heading', { name: 'Legal Agreement & E-Signature' })
    ).toBeVisible();
    await page.getByRole('group', { name: /collar with tag/i }).getByLabel('I Agree').check();
    await page
      .getByRole('group', { name: /Foster Agreement Terms & Acknowledgment/i })
      .getByLabel('I Agree')
      .check();
    await page.getByLabel(/E-Signature/i).fill('Maya FosterNative');
    await page.getByLabel(/Last 4 digits/i).fill('4829');
    await page.getByLabel(/Subscribe me for Pupdates/i).check();
    await page.getByRole('button', { name: 'Submit Foster Application' }).click();

    await expect(page).toHaveURL(/\/thankyou$/);
    await expect(
      page.getByRole('heading', { name: 'Foster Application Submitted!' })
    ).toBeVisible();

    // Verify inside CRM Applications & Newsletter Inbox
    await page.goto('/crm/applications');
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
    const card = page.locator('article', { hasText: 'Maya FosterNative' });
    await expect(card).toBeVisible();
    await expect(card.getByText(/Age \d+ \(25\+ OK\)/)).toBeVisible();
    await expect(card.getByText(/Rent · Landlord: Yes/)).toBeVisible();
    await expect(card.getByText('Waiver Signed')).toBeVisible();
    await expect(card.getByRole('button', { name: /ID: ••••/ })).toBeVisible();
    await card.getByRole('button', { name: /ID: ••••/ }).click();
    await expect(card.getByRole('button', { name: /ID: 4829/ })).toBeVisible();
    await card.getByRole('button', { name: 'View Full Foster Application' }).click();
    await expect(card.getByText('Alex Landlord 310-555-0199')).toBeVisible();
    await expect(card.getByText('2 brisk beach walks daily')).toBeVisible();

    // Approve syncs Contact with Foster role
    await card.getByRole('button', { name: /Approve & Sync Contact/i }).click();
    await page.goto('/crm/inbox');
    await expect(page.getByText('maya.fosternative@example.com')).toBeVisible();
  });
});

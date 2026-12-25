import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.describe('Native Web Forms (STAY, PASS, Volunteer, Foster Inquiry)', () => {
  test('STAY support request submits all 3 steps and appears in CRM', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop end-to-end CRM sync');
    await page.goto('/stay-request');
    await page.getByLabel('Your Full Name *').fill('Jordan StayUser');
    await page.getByLabel('Email Address *').fill('jordan.stay@example.com');
    await page.getByLabel('ZIP Code *').fill('90026');
    await page.getByLabel("Dog's Name *").fill('Sunny');
    await page.getByLabel(/what breed/i).fill('Terrier Mix');
    await page.getByLabel(/Dog's age/i).fill('4 years');
    await page.getByLabel('Medium (26-60 lbs)').check();
    await page.getByLabel(/Where did you get your dog/i).fill('LA Shelter');
    await page.getByLabel(/How long has your dog been in your care/i).fill('3 years');
    await page.getByRole('button', { name: /Continue to Situation/i }).click();

    await page.getByLabel('Housing-related issue').check();
    await page.getByRole('group', { name: /keep your dog while we assist/i }).getByLabel('Yes').check();
    await page.getByLabel(/Tell us a little more/i).fill('Need landlord pet deposit guidance.');
    await page.getByLabel("I've considered it, but I'm looking for alternatives").check();
    await page.getByLabel(/share your timeline/i).fill('60 days');
    await page.getByLabel('Housing-related resources').check();
    await page.getByRole('button', { name: /Continue to Medical/i }).click();

    await page.getByLabel('Spayed/Neutered').check();
    await page.getByLabel(/last visit to the vet/i).fill('June 2026');
    await page.getByLabel(/medical history/i).fill('Healthy');
    await page.getByRole('group', { name: /cooperatively work/i }).getByLabel('I have read and I agree').check();
    await page.getByRole('group', { name: /does not guarantee/i }).getByLabel('I have read and I agree').check();
    await page.getByRole('button', { name: 'Submit STAY Request' }).click();

    await expect(page).toHaveURL(/\/thankyou$/);
    await expect(page.getByRole('heading', { name: 'STAY Support Request Received!' })).toBeVisible();
  });

  test('PASS re-homing form submits behavior grids & Drive link cleanly', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop end-to-end CRM sync');
    await page.goto('/rehoming-application');
    await page.getByRole('group', { name: /not an Owner Release Agreement/i }).getByLabel('I have read and I agree').check();
    await page.getByLabel('Your Full Name *').fill('Sam PassOwner');
    await page.getByLabel('Your E-mail *').fill('sam.pass@example.com');
    await page.getByLabel(/Phone number and best day/i).fill('310-555-0888 evenings');
    await page.getByLabel('ZIP Code *').fill('90291');
    await page.getByLabel(/Dog's Name and Nickname/i).fill('Buddy');
    await page.getByLabel(/what breed/i).fill('Lab Mix');
    await page.getByLabel(/Dog's age/i).fill('5 yrs');
    await page.getByLabel('Medium (26-60 lbs)').check();
    await page.getByLabel(/Where did you get your dog/i).fill('Friend');
    await page.getByLabel(/How long has your dog/i).fill('4 yrs');
    await page.getByLabel(/Reason your dog needs a new home/i).fill('Moving overseas');
    await page.getByRole('group', { name: /temporarily/i }).getByLabel('Yes').check();
    await page.getByLabel(/ideal rehoming timeline/i).fill('3 months');
    for (const row of [
      'Good with children',
      'Good with other dogs',
      'Good with cats',
      'Good on a leash',
      'House-trained',
      'Crate-trained',
    ]) {
      await page.getByLabel(`${row}: Yes`).check();
    }
    await page.getByLabel(/Special traits/i).fill('Loves tennis balls');
    await page.getByLabel(/Interaction with children/i).fill('Gentle');
    await page.getByLabel(/Interaction with other dogs/i).fill('Friendly');
    await page.getByLabel(/Bad habits/i).fill('Afraid of fireworks');
    await page.getByRole('button', { name: /Continue to Household/i }).click();

    await page.getByRole('group', { name: /outside for bathroom/i }).getByLabel('Yes').check();
    await page.getByLabel(/How many times a day/i).fill('3');
    await page.getByLabel('No, never has accidents').check();
    await page.getByLabel('1-3 hours', { exact: true }).first().check();
    await page.getByRole('group', { name: /without people daily/i }).getByLabel('1-3 hours').check();
    await page.getByLabel('Free in the house').check();
    await page.getByLabel('home alone: None').check();
    await page.getByLabel('at home with company: None').check();
    await page.getByLabel(/bathing, petting/i).fill('Calm');
    for (const row of ['Tail or Rear End', 'Head, Neck or Ears', 'Legs, Paws or Nails', 'Back, Belly or Torso']) {
      await page.getByLabel(`${row}: No reaction`).check();
    }
    await page.getByRole('group', { name: /Allowed on furniture/i }).getByLabel('Yes').check();
    await page.getByLabel('Enjoys').check();
    await page.getByLabel('Sit', { exact: true }).check();
    await page.getByLabel(/Favorite treats/i).fill('Peanut butter');
    await page.getByLabel(/Current food brand/i).fill('Ollie, 2x/day');
    await page.getByRole('button', { name: /Continue to Medical/i }).click();

    await page.getByLabel('Spayed/Neutered').check();
    await page.getByLabel(/Any surgeries other than/i).fill('None');
    await page.getByLabel(/last visit to the vet/i).fill('May 2026');
    await page.getByLabel(/behave during vet visits/i).fill('Friendly');
    await page.getByRole('group', { name: /muzzled at the vet/i }).getByLabel('No').check();
    await page.getByLabel(/Other medical history/i).fill('None');
    await page.getByRole('button', { name: /Continue to Records/i }).click();

    await page.getByLabel(/Shared Drive Link/i).fill('https://drive.google.com/drive/folders/sample');
    await page.getByRole('group', { name: /cooperatively work/i }).getByLabel('I have read and I agree').check();
    await page.getByRole('group', { name: /not an Owner Release Agreement/i }).getByLabel('I have read and I agree').check();
    await page.getByRole('button', { name: 'Submit Re-Homing Inquiry' }).click();

    await expect(page).toHaveURL(/\/thankyou$/);
    await expect(page.getByRole('heading', { name: 'P.A.S.S. Inquiry Submitted!' })).toBeVisible();
  });

  test('Foster Inquiry quick form routes into CRM Inbox', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop end-to-end CRM sync');
    await page.goto('/foster-inquiry');
    await page.getByLabel('Full Name *').fill('Taylor Inquirer');
    await page.getByLabel('Email *').fill('taylor.inq@example.com');
    await page.getByLabel(/City \/ Neighborhood/i).fill('Culver City');
    await page.getByLabel(/Questions or preferred dog/i).fill('Can I foster a calm senior pup?');
    await page.getByRole('button', { name: 'Send Foster Inquiry' }).click();

    await expect(page).toHaveURL(/\/thankyou$/);
    await expect(page.getByRole('heading', { name: 'Foster Inquiry Sent!' })).toBeVisible();

    // Verify all 3 submissions persisted inside CRM Applications & Inbox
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
    const stayCard = page.locator('article', { hasText: 'Jordan StayUser' });
    await expect(stayCard).toBeVisible();
    await stayCard.getByRole('button', { name: 'View Full S.T.A.Y. Application' }).click();
    await expect(stayCard.getByText('Need landlord pet deposit guidance.', { exact: true })).toBeVisible();

    const passCard = page.locator('article', { hasText: 'Sam PassOwner' });
    await expect(passCard).toBeVisible();
    await expect(passCard.getByText('Drive Link Included')).toBeVisible();
    await passCard.getByRole('button', { name: 'View Full P.A.S.S. Application' }).click();
    await expect(passCard.getByText(/Good with children: Yes/i)).toBeVisible();

    await page.goto('/crm/inbox');
    await expect(page.getByText('taylor.inq@example.com')).toBeVisible();
  });
});

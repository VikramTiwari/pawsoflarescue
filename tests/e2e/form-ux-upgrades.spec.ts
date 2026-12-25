import { test, expect } from '@playwright/test';

test.describe('Form UX Upgrades (ZIP, Chips, Copy, Cross-Form, Set-All, R2 Upload, Resume Link)', () => {
  test('ZIP auto-fills City/State, phone formats, chips/copy work, cross-form prefill & D1 resume link work', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop full UX upgrade flow');

    await page.goto('/foster-application');
    await page.getByLabel(/First Name \(Primary Caregiver\)/i).fill('Casey');
    await page.getByLabel(/Last Name \(Primary Caregiver\)/i).fill('Helper');
    await page.getByLabel('Email Address *').fill('casey.helper@example.com');
    await page.getByLabel(/Cell Phone/i).fill('3105550199');
    await expect(page.getByLabel(/Cell Phone/i)).toHaveValue('(310) 555-0199');

    // Quick chip fills call time
    await page.getByRole('button', { name: '8:30 PM', exact: true }).click();
    await expect(page.getByLabel(/Up until what time/i)).toHaveValue('8:30 PM');

    // ZIP 90401 auto-fills City = Santa Monica, State = CA
    await page.getByLabel(/ZIP Code/i).fill('90401');
    await expect(page.getByLabel('City *')).toHaveValue('Santa Monica');
    await expect(page.getByLabel('State *')).toHaveValue('CA');

    // "Same as applicant" copy chip fills primary caregiver
    await page.getByRole('button', { name: 'Same as applicant' }).click();
    await expect(page.getByLabel(/Who would be the primary caregiver/i)).toHaveValue('Casey Helper');

    // Save & Get Resume Link -> clears localStorage -> resumes from D1 token!
    await page.getByRole('button', { name: /Save & Resume Link/i }).click();
    const dlg = page.getByRole('dialog', { name: 'Save and Resume Link' });
    await expect(dlg).toBeVisible();
    const resumeUrl = await dlg.getByLabel('Private resume link').inputValue();
    expect(resumeUrl).toContain('?resume=drf-');
    await page.evaluate(() => window.localStorage.removeItem('polar_foster_application_draft_v1'));

    await page.goto(resumeUrl);
    await expect(page.getByLabel('Email Address *')).toHaveValue('casey.helper@example.com');
    await expect(page.getByLabel('City *')).toHaveValue('Santa Monica');

    // Cross-form profile reuse banner appears on /adopt and prefills saved fields!
    await page.goto('/adopt');
    await expect(page.getByText(/saved answers/i)).toBeVisible();
    await page.getByRole('button', { name: 'Prefill Saved Info' }).click();
    await expect(page.getByLabel('First Name *')).toHaveValue('Casey');
    await expect(page.getByLabel('Email *')).toHaveValue('casey.helper@example.com');
    await expect(page.getByLabel('City *')).toHaveValue('Santa Monica');

    // Inline error count banner shows multiple missing answers at once
    await page.getByRole('button', { name: /Continue to Home & Family/i }).click();
    await expect(page.getByText(/required answers remaining/i)).toBeVisible();
  });

  test('P.A.S.S. Set-all grid helpers and direct R2 PDF upload work end-to-end', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop R2 document upload check');
    await page.goto('/rehoming-application');
    await page.getByRole('group', { name: /not an Owner Release Agreement/i }).getByLabel('I have read and I agree').check();
    await page.getByLabel('Your Full Name *').fill('Upload Owner');
    await page.getByLabel('Your E-mail *').fill('upload.owner@example.com');
    await page.getByLabel(/Phone number and best day/i).fill('310-555-0444');
    await page.getByLabel('ZIP Code *').fill('90291');
    await page.getByLabel(/Dog's Name and Nickname/i).fill('Pippin');
    await page.getByLabel(/what breed/i).fill('Poodle Mix');
    await page.getByLabel(/Dog's age/i).fill('3 yrs');
    await page.getByLabel('Small (25 lbs or less)').check();
    await page.getByLabel(/Where did you get your dog/i).fill('Shelter');
    await page.getByLabel(/How long has your dog/i).fill('2 yrs');
    await page.getByLabel(/Reason your dog needs a new home/i).fill('Relocating');
    await page.getByRole('group', { name: /temporarily/i }).getByLabel('No').check();

    // One-click "Set all: Yes" fills all 6 Quick Behavior Snapshot rows at once!
    await page.getByRole('button', { name: 'Set all: Yes' }).click();
    await expect(page.getByLabel('Good with children: Yes')).toBeChecked();
    await expect(page.getByLabel('Crate-trained: Yes')).toBeChecked();

    await page.getByLabel(/Special traits/i).fill('Sweet');
    await page.getByLabel(/Interaction with children/i).fill('Gentle');
    await page.getByLabel(/Interaction with other dogs/i).fill('Playful');
    await page.getByLabel(/Bad habits/i).fill('None');
    await page.getByRole('button', { name: /Continue to Household/i }).click();

    await page.getByRole('group', { name: /outside for bathroom/i }).getByLabel('Yes').check();
    await page.getByLabel(/How many times a day/i).fill('4');
    await page.getByLabel('No, never has accidents').check();
    await page.getByLabel('Never/Not crate-trained').check();
    await page.getByRole('group', { name: /without people daily/i }).getByLabel('1-3 hours').check();
    await page.getByLabel('Free in the house').check();
    await page.getByRole('button', { name: 'Set all: None' }).click();
    await page.getByLabel(/bathing, petting/i).fill('Good');
    await page.getByRole('button', { name: 'Set all: No reaction', exact: true }).click();
    await page.getByRole('group', { name: /Allowed on furniture/i }).getByLabel('Yes').check();
    await page.getByLabel('Enjoys').check();
    await page.getByLabel('Sit', { exact: true }).check();
    await page.getByLabel(/Favorite treats/i).fill('Carrots');
    await page.getByLabel(/Current food brand/i).fill('Kibble');
    await page.getByRole('button', { name: /Continue to Medical/i }).click();

    await page.getByLabel('Spayed/Neutered').check();
    await page.getByLabel(/Any surgeries other than/i).fill('None');
    await page.getByLabel(/last visit to the vet/i).fill('2026');
    await page.getByLabel(/behave during vet visits/i).fill('Calm');
    await page.getByRole('group', { name: /muzzled at the vet/i }).getByLabel('No').check();
    await page.getByLabel(/Other medical history/i).fill('None');
    await page.getByRole('button', { name: /Continue to Records/i }).click();

    // Direct R2 PDF upload!
    await page.locator('input[type="file"]').setInputFiles({
      name: 'vaccines.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF'),
    });
    await expect(page.getByRole('link', { name: 'vaccines.pdf' })).toBeVisible();
    await page.getByRole('group', { name: /cooperatively work/i }).getByLabel('I have read and I agree').check();
    await page.getByRole('group', { name: /not an Owner Release Agreement/i }).getByLabel('I have read and I agree').check();
    await page.getByRole('button', { name: 'Submit Re-Homing Inquiry' }).click();
    await expect(page).toHaveURL(/\/thankyou$/);

    // Verify uploaded PDF link appears inside CRM Application Details!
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
    const card = page.locator('article', { hasText: 'Upload Owner' });
    await expect(card).toBeVisible();
    await card.getByRole('button', { name: 'View Full P.A.S.S. Application' }).click();
    await expect(card.getByRole('link', { name: 'vaccines.pdf' })).toBeVisible();
  });
});

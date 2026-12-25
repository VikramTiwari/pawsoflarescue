import { test, expect } from '@playwright/test';

test.describe('Forms Edge Cases, Alias Redirects & Zero External Forms', () => {
  test('all form alias routes redirect cleanly to canonical native routes', async ({ page }) => {
    const redirects = [
      ['/fosterapplication', /\/foster-application$/],
      ['/volunteersignup', /\/volunteer-signup$/],
      ['/stay-form', /\/stay-request$/],
      ['/pass-application', /\/rehoming-application$/],
      ['/adoptabledogs-mickjagger', /\/adoptabledogs\/mick-jagger$/],
    ] as const;

    for (const [from, toRe] of redirects) {
      await page.goto(from);
      await expect(page).toHaveURL(toRe);
    }
  });

  test('Foster Application conditional pets & backyard branches, Back button, and Reset Draft work', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop conditional branch check');
    await page.goto('/foster-application');
    await page.getByLabel(/First Name \(Primary Caregiver\)/i).fill('Cond');
    await page.getByLabel(/Last Name \(Primary Caregiver\)/i).fill('Tester');
    await page.getByLabel('Email Address *').fill('cond@example.com');
    await page.getByLabel(/Cell Phone/i).fill('310-555-0101');
    await page.getByLabel(/Up until what time of night/i).fill('9 PM');
    await page.getByLabel(/Date of Birth/i).fill('1988-02-02');
    await page.getByLabel(/Street Address/i).fill('789 Sunset Blvd');
    await page.getByLabel('City *').fill('Los Angeles');
    await page.getByLabel('State *').selectOption('CA');
    await page.getByLabel(/ZIP Code/i).fill('90028');
    await page.getByLabel(/social media/i).fill('None');
    await page.getByLabel('Yes', { exact: true }).first().check();
    await page.getByRole('group', { name: /discussed fostering with all members/i }).getByLabel('Yes').check();
    await page.getByLabel(/Who would be the primary caregiver/i).fill('Cond Tester');
    await page.getByRole('button', { name: /Continue to Match/i }).click();

    // Long Term reveals 6-12 month commitment
    await page.getByLabel('Long Term/Until Adoption').check();
    await expect(page.getByText(/6 months to a year/i)).toBeVisible();
    await page.getByRole('group', { name: /6 months to a year/i }).getByLabel('Yes').check();
    await page.getByLabel('Beginner', { exact: true }).check();
    await page.getByLabel('Basic Obedience').check();
    await page.getByLabel(/neglected or abused dog/i).fill('None');
    await page.getByLabel(/Small: less than 15 pounds/i).check();
    await page.getByLabel('Short Walks').check();
    await page.getByRole('button', { name: /Continue to Home/i }).click();

    // Own hides landlord fields
    await page.getByLabel(/hours a week do you work/i).fill('40 hrs');
    await page.getByLabel('House', { exact: true }).check();
    await page.getByRole('group', { name: /Do you own or rent/i }).getByLabel('Own').check();
    await expect(page.getByLabel(/Landlord's contact information/i)).toBeHidden();
    await page.getByRole('group', { name: /insurance policy/i }).getByLabel('No').check();
    await page.getByLabel('Live Alone', { exact: true }).check();
    await page.getByLabel(/Do children visit/i).fill('No');
    await page.getByLabel(/without supervision/i).fill('16');
    await page.getByLabel(/allergies/i).fill('None');
    await page.getByRole('group', { name: /US citizen/i }).getByLabel('Yes').check();
    await page.getByLabel(/moving or traveling/i).fill('None');
    await page.getByRole('button', { name: /Continue to Pets & Vet/i }).click();

    // Current pets = Yes reveals vet & pet record fields!
    await page.getByRole('group', { name: /currently have any companion animals/i }).getByLabel('Yes').check();
    await expect(page.getByLabel(/Which vet do your animals go to/i)).toBeVisible();
    await page.getByLabel(/breed, age, size/i).fill('1 senior beagle mix');
    await page.getByLabel(/adjust to a new dog/i).fill('Very calm');
    await page.getByRole('group', { name: /All pets fixed/i }).getByLabel('Yes').check();
    await page.getByRole('group', { name: /Up to date on vaccines/i }).getByLabel('Yes').check();
    await page.getByRole('group', { name: /heartworm & flea/i }).getByLabel('Yes').check();
    await page.getByLabel(/obedience training/i).fill('Basic class');
    await page.getByLabel(/Which vet do your animals go to/i).fill('West LA Vet');
    await page.getByLabel(/ever walked a dog off-leash/i).fill('No');
    await page.getByLabel(/on-leash or off-leash/i).fill('On-leash');
    await page.getByLabel(/meet the dog at a scheduled appointment/i).fill('Yes');
    await page.getByRole('button', { name: /Continue to Safety/i }).click();

    // Back yard reveals fence, gates, pool, gardener fields!
    await page.getByLabel('Back yard', { exact: true }).check();
    await expect(page.getByLabel(/Fence type & condition/i)).toBeVisible();
    await expect(page.getByLabel(/Pool\?/i)).toBeVisible();

    // Back button returns to Step 4 preserving state, Reset Draft clears everything
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page.getByLabel(/Which vet do your animals go to/i)).toHaveValue('West LA Vet');
    await page.getByRole('button', { name: /Reset Draft/i }).click();
    await expect(page.getByLabel(/First Name \(Primary Caregiver\)/i)).toHaveValue('');
  });

  test('Dog Detail CTA pre-fills /adopt, Volunteer roles route natively, and Ask Gizmo submits', async ({
    page,
  }) => {
    await page.goto('/adoptabledogs/mick-jagger');
    await page.locator('main').getByRole('link', { name: 'Adoption Application' }).click();
    await expect(page).toHaveURL(/\/adopt\?dog=MICK(%20|\+)JAGGER/);
    await expect(page.getByLabel(/Name of Dog you're interested in/i)).toHaveValue('MICK JAGGER');

    // Foster role detail links directly to native /foster-application and /foster-inquiry
    await page.goto('/volunteerjobs/foster');
    await expect(page.getByRole('link', { name: 'Sign Up Now!' }).first()).toHaveAttribute(
      'href',
      '/foster-application'
    );
    await expect(page.getByRole('link', { name: 'Quick Foster Inquiry Form' })).toHaveAttribute(
      'href',
      '/foster-inquiry'
    );

    // Ask Gizmo standalone page
    await page.goto('/askgizmo');
    await page.getByLabel(/Name/i).first().fill('Gizmo Reader');
    await page.getByLabel(/Email/i).first().fill('gizmo.reader@example.com');
    await page.getByLabel(/Question/i).fill('Best slow feeder bowl for small dogs?');
    await page.getByRole('button', { name: /Ask Gizmo|Submit/i }).first().click();
    await expect(page.getByRole('status')).toBeVisible();
  });

  test('zero external Google Form or Salesforce links appear on public pages', async ({ page }) => {
    const routes = [
      '/',
      '/apply',
      '/adoptabledogs',
      '/adoptabledogs/mick-jagger',
      '/foster',
      '/foster-success-stories',
      '/fostersignup',
      '/volunteer',
      '/volunteerjobs',
      '/volunteerjobs/foster',
      '/stay',
      '/rehomingyourdog',
    ];
    for (const r of routes) {
      await page.goto(r);
      const badHrefs = await page.evaluate(() =>
        Array.from(document.querySelectorAll('a[href]'))
          .map((a) => a.getAttribute('href') || '')
          .filter((h) => /docs\.google\.com\/forms|forms\.gle|salesforce-sites|my\.site\.com/i.test(h))
      );
      expect(badHrefs, `External form links found on ${r}`).toEqual([]);
    }
  });
});

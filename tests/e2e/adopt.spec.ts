import { test, expect } from '@playwright/test';

test.describe('Adopt Flow (Listings, Carousel, Lightbox, Detail, Process, Application)', () => {
  test('displays Mick Jagger and Lily & Scarlett with working carousels and zoom lightbox', async ({
    page,
  }) => {
    await page.goto('/adoptabledogs');

    await expect(page.getByTestId('dog-card-mick-jagger')).toBeVisible();
    await expect(page.getByTestId('dog-card-lily-&-scarlett')).toBeVisible();

    // Advance Mick Jagger carousel (full 9-photo gallery matching live site)
    const counter = page.getByTestId('carousel-counter-mick-jagger');
    await expect(counter).toContainText('1/9');
    await page.getByRole('button', { name: 'Next photo of MICK JAGGER' }).click({ force: true });
    await expect(counter).toContainText('2/9');
    await page.getByRole('button', { name: 'Previous photo of MICK JAGGER' }).click({ force: true });
    await expect(counter).toContainText('1/9');

    // Open lightbox zoom and navigate with keyboard arrows + Escape
    await page.getByRole('button', { name: /Press to zoom photo 1 of MICK JAGGER/i }).click();
    const dialog = page.getByRole('dialog', { name: 'MICK JAGGER photo gallery' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(dialog).toContainText('2 / 9');
    await page.keyboard.press('ArrowLeft');
    await expect(dialog).toContainText('1 / 9');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('dog detail pages load full bios and navigate between dogs', async ({ page }) => {
    await page.goto('/adoptabledogs');
    await page
      .getByTestId('dog-card-mick-jagger')
      .getByRole('link', { name: 'Learn More' })
      .click();

    await expect(page).toHaveURL(/\/adoptabledogs\/mick-jagger$/);
    await expect(page.getByRole('heading', { name: 'MICK JAGGER' })).toBeVisible();
    await expect(page.getByText(/world's most NOT NEEDY dog/i)).toBeVisible();

    await page.getByRole('link', { name: /Next: LILY & SCARLETT/i }).click();
    await expect(page).toHaveURL(/\/adoptabledogs\/lily-%26-scarlett$/);
    await expect(page.getByRole('heading', { name: 'LILY & SCARLETT' })).toBeVisible();
    await expect(page.getByText(/Miniature Pinscher duo/i)).toBeVisible();
  });

  test('learn-about-adoption page displays Why Adopt, 5 steps, and Virtual Volunteer banner', async ({
    page,
  }) => {
    await page.goto('/learn-about-adoption');
    await expect(page.getByRole('heading', { name: 'Why Adopt?' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How does it work?' })).toBeVisible();
    await expect(page.getByText('Send us your application')).toBeVisible();
    await expect(page.getByText('Official adoption')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Become a Virtual Volunteer' })).toHaveAttribute(
      'href',
      '/virtuallyvolunteer'
    );
  });

  test('adoption application enforces validation and navigates to thank-you page', async ({
    page,
  }) => {
    await page.goto('/adopt?dog=MICK%20JAGGER');
    await expect(page.getByRole('heading', { name: 'Adoption Application' })).toBeVisible();
    await expect(page.getByLabel(/Name of Dog you're interested in/i)).toHaveValue('MICK JAGGER');

    // Step 1 validation
    await page.getByRole('button', { name: /Continue to Home & Family/i }).click();
    await expect(page.getByRole('alert').first()).toContainText('First Name');

    await page.getByLabel('First Name *').fill('Alex');
    await page.getByLabel('Last Name *').fill('Rivera');
    await page.getByLabel('Email *').fill('alex@example.com');
    await page.getByLabel('Cell Phone *').fill('310-555-0199');
    await page.getByLabel(/Length of time at current residence/i).fill('3 years');
    await page.getByLabel(/Street Address/i).fill('456 Lincoln Blvd');
    await page.getByLabel('City *').fill('Santa Monica');
    await page.getByLabel('State *').selectOption('CA');
    await page.getByLabel(/Zip \/ Postal Code/i).fill('90401');
    await page.getByLabel(/Social media/i).fill('None');
    await page.getByRole('button', { name: /Continue to Home & Family/i }).click();

    // Step 2: Rent conditional requires landlord info
    await page.getByLabel(/How often have you moved/i).fill('Once in 5 years');
    await page.getByLabel(/Occupation \/ Employer/i).fill('Engineer, WFH');
    await page.getByLabel(/How many hours a week do you work/i).fill('40');
    await page.getByLabel('Apartment', { exact: true }).check();
    await page.getByRole('group', { name: /Do you own or rent/i }).getByLabel('Rent').check();
    await expect(page.getByLabel(/Landlord's permission/i)).toBeVisible();
    await page.getByLabel(/Landlord's permission/i).fill('Pat Landlord 310-555-0100');
    await page.getByRole('group', { name: /US citizen/i }).getByLabel('Yes').check();
    await page.getByLabel(/Who would be the primary caregiver/i).fill('Alex Rivera');
    await page.getByLabel('Intermediate', { exact: true }).check();
    await page.getByLabel(/Why are you looking to adopt/i).fill('Ready for a loyal companion.');
    await page.getByLabel(/Names, ages & relationships/i).fill('Solo adult');
    await page.getByLabel(/Do children visit/i).fill('No');
    await page.getByLabel(/At what age is a child responsible/i).fill('16');
    await page.getByLabel(/household animal allergies/i).fill('None');
    await page.getByRole('button', { name: /Continue to Pets & History/i }).click();

    // Step 3: No current pets skips pet records
    await page.getByRole('group', { name: /currently have companion animals/i }).getByLabel('No').check();
    await expect(page.getByLabel(/All companion animals fixed/i)).toBeHidden();
    await page.getByLabel(/Veterinarian name/i).fill('N/A');
    await page.getByLabel(/ever walked a dog off-leash/i).fill('No');
    await page.getByLabel(/on- or off-leash/i).fill('Always on leash');
    await page.getByLabel(/ever given up a companion animal/i).fill('No');
    await page.getByLabel(/ever allowed an animal to breed/i).fill('No');
    await page.getByLabel(/ever had a pet euthanized/i).fill('No');
    await page.getByLabel(/obedience training/i).fill('No prior dogs');
    await page.getByLabel(/Moving or traveling in the next 12 months/i).fill('None');
    await page.getByLabel(/present relationship changed/i).fill('Me');
    await page.getByLabel(/Can all household members attend/i).fill('Yes');
    await page.getByRole('button', { name: /Continue to Yard & Routine/i }).click();

    // Step 4: No yard skips fence questions
    await page.getByLabel('No yard', { exact: true }).check();
    await expect(page.getByLabel(/Fence type/i)).toBeHidden();
    await page.getByRole('group', { name: /Poisons/i }).getByLabel('No').check();
    await page.getByLabel(/someone home during the day/i).fill('Yes, Alex');
    await page.getByLabel(/Hours alone daily/i).fill('2 hrs');
    await page.getByLabel(/Area where the dog will be left alone/i).fill('Living room');
    await page.getByLabel(/Off-limits rooms/i).fill('None');
    await page.getByRole('group', { name: /Allowed on furniture/i }).getByLabel('Yes').check();
    await page.getByLabel(/Intermediate \(2-3 long walks/i).check();
    await page.getByLabel(/Regular exercise plan/i).fill('Daily beach walks');
    await page.getByLabel(/Walking device/i).fill('Front-clip harness');
    await page.getByLabel(/Kind of leash/i).fill('6 ft nylon leash');
    await page.getByLabel(/sleep at night/i).fill('Dog bed');
    await page.getByLabel(/groom\/bathe/i).fill('Me');
    await page.getByLabel(/Food type\/brand/i).fill('Kibble, twice daily');
    await page.getByLabel(/Care plan when you travel/i).fill('Trusted sitter');
    await page.getByLabel(/collar & ID tag/i).fill('Yes always');
    await page.getByRole('button', { name: /Continue to Commitment/i }).click();

    // Step 5: Commitment
    await page.getByLabel('Call the rescue for help').check();
    await page.getByLabel(/Method you intend to housetrain/i).fill('Positive reinforcement');
    await page.getByLabel('Replace with proper toy').check();
    await page.getByLabel(/Unacceptable behavior/i).fill('Will consult a trainer');
    await page.getByRole('group', { name: /obedience class/i }).getByLabel('Yes').check();
    await page.getByRole('group', { name: /recommended trainer/i }).getByLabel('Yes').check();
    await page.getByLabel(/15–20 year/i).fill('Yes');
    await page.getByLabel('No Limit').check();
    await page.getByLabel(/plan if costly medical care/i).fill('Savings & insurance');
    await page.getByLabel(/pet insurance/i).fill('Yes');
    await page.getByLabel(/reasoning to euthanize/i).fill('Severe terminal suffering per vet');
    await page.getByLabel('I would never give up on my dog').check();
    await page.getByLabel(/becomes ill 6 mo or 6 yrs later/i).fill('No, never');
    await page.getByLabel(/prompt returning/i).fill('Nothing');
    await page.getByLabel(/if you move locally/i).fill('Dog moves with me');
    await page.getByLabel(/landlord issues arise/i).fill('Find pet-friendly housing');
    await page.getByLabel(/if something happened to you/i).fill('My sister');
    await page.getByLabel(/adopt from another rescue/i).fill('No');
    await page.getByRole('button', { name: /Continue to Sign & Submit/i }).click();

    // Step 6: Agreement & E-Signature
    await page.getByRole('group', { name: /understand and agree/i }).getByLabel('I Understand and Agree').check();
    await page.getByLabel(/E-Signature/i).fill('Alex Rivera');
    await page.getByLabel(/Date of Birth/i).fill('1992-04-12');
    await page.getByLabel(/Last 4 digits/i).fill('7712');
    await page.getByRole('button', { name: 'Submit Adoption Application' }).click();

    await expect(page).toHaveURL(/\/thankyou$/);
    await expect(page.getByRole('heading', { name: 'Thank You for Applying!' })).toBeVisible();
    await expect(page.getByText(/Thank you, Alex!/i)).toBeVisible();
    await expect(page.getByText(/MICK JAGGER/i)).toBeVisible();
  });
});

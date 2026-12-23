import { test, expect } from '@playwright/test';

test.describe('Secondary Pages', () => {
  test('stay page displays S.T.A.Y. artwork, guidance, and Request Support link', async ({
    page,
  }) => {
    await page.goto('/stay');
    await expect(page.getByRole('img', { name: /S\.T\.A\.Y\./i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Request Support' })).toHaveAttribute(
      'href',
      'https://forms.gle/WVCZhDLy5RdUTdvc6'
    );
  });

  test('rehomingyourdog displays P.A.S.S. warning, checklist, and inquiry button', async ({
    page,
  }) => {
    await page.goto('/rehomingyourdog');
    await expect(page.getByRole('heading', { name: /Re- homing your dog/i })).toBeVisible();
    await expect(page.getByText('Vaccine Records')).toBeVisible();
    await expect(page.getByText('Spay/Neuter Certificate')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Submit Inquiry Here' })).toHaveAttribute(
      'href',
      /docs\.google\.com\/forms/
    );
  });

  test('apply page displays Adoption, Foster, and Volunteer split panels', async ({ page }) => {
    await page.goto('/apply');
    await expect(page.getByRole('heading', { name: /ADOPTION APPLICATION/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /FOSTER APPLICATION/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /APPLY TO VOLUNTEER/i })).toBeVisible();
  });

  test('mission and our-mission render full mission statement', async ({ page }) => {
    for (const path of ['/mission', '/our-mission']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: /OUR MISSION/i })).toBeVisible();
      await expect(page.getByText(/In OTHER words\.\.\./i)).toBeVisible();
      await expect(page.getByText(/AAAND Repeat\./i)).toBeVisible();
    }
  });

  test('shop page renders banner carousel and Bonfire store link', async ({ page }) => {
    await page.goto('/shop');
    await expect(page.getByRole('heading', { name: 'STAY COZY' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Shop today!' })).toHaveAttribute(
      'href',
      'https://www.bonfire.com/store/pawsoflarescue/'
    );
    await page.getByRole('button', { name: 'Next merch banner' }).click();
    await expect(page.getByRole('heading', { name: 'SHOP' })).toBeVisible();
  });

  test('success-stories and donatenew render properly', async ({ page }) => {
    await page.goto('/success-stories');
    await expect(page.getByRole('heading', { name: 'Success Stories' })).toBeVisible();
    await expect(page.getByText("Biggie Smalls' Happily Ever After!")).toBeVisible();

    await page.goto('/donatenew');
    await expect(page.getByText('Where does your money go?')).toBeVisible();
    await expect(page.getByText('MEDICAL', { exact: true })).toBeVisible();
    await expect(page.getByText('SUPPLIES', { exact: true })).toBeVisible();
    await expect(page.getByText('EXTRA TLC', { exact: true })).toBeVisible();
  });

  test('extra live routes render cleanly (askgizmo, congratulations, volunteerthankyousignup, features, muffinface, fostersignup)', async ({
    page,
  }) => {
    await page.goto('/askgizmo');
    await expect(page.getByRole('heading', { name: 'Got Questions?' })).toBeVisible();
    await page.getByPlaceholder('Email *').fill('doglover@example.com');
    await page.getByPlaceholder(/What would you like to ask Gizmo/i).fill('Best chew toys?');
    await page.getByRole('button', { name: 'Submit Question!' }).click();
    await expect(page.getByRole('status')).toContainText('Question submitted!');

    await page.goto('/congratulations');
    await expect(page.getByRole('heading', { name: /Congratulations on your new family member/i })).toBeVisible();
    await expect(page.getByText('pawsoflarescue@gmail.com')).toBeVisible();

    await page.goto('/volunteerthankyousignup');
    await expect(page.getByRole('heading', { name: /THANK YOU FOR JOINING OUR TEAM/i })).toBeVisible();

    await page.goto('/features');
    await expect(page.getByRole('heading', { name: 'Hallmark Channel Feature' })).toBeVisible();

    await page.goto('/fostersignup');
    await expect(page.getByRole('heading', { name: 'Foster Sign Up Form' })).toBeVisible();

    await page.goto('/adoptabledogs-muffinface');
    await expect(page.getByRole('heading', { name: 'MUFFINFACE' })).toBeVisible();

    await page.goto('/adoptabledogs-mickjagger');
    await expect(page).toHaveURL(/\/adoptabledogs\/mick-jagger$/);
    await expect(page.getByRole('heading', { name: 'MICK JAGGER' })).toBeVisible();
  });
});

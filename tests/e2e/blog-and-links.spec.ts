import { test, expect } from '@playwright/test';

test.describe('Blog Readability, Auto-Linking & Original Hyperlinks', () => {
  test('gizmoanswered-fostering renders structured Q&A, headings, L.A. subheadings, bullets, disclaimer, and CTA', async ({
    page,
  }) => {
    await page.goto('/post/gizmoanswered-fostering');
    const article = page.locator('article');

    // Reader question blockquote
    await expect(article.locator('blockquote')).toContainText('Reader Question');
    await expect(article.locator('blockquote')).toContainText('Emma');

    // 6 numbered/final-thoughts headings + CTA heading
    const h2s = await article.locator('h2').allTextContents();
    expect(h2s).toContain('1. Behavioral Issues');
    expect(h2s).toContain('5. Emotional Attachment and Letting Go');
    expect(h2s).toContain('Final Thoughts');

    // 5 subheadings preserving dotted acronym "L.A."
    const h3s = await article.locator('h3').allTextContents();
    expect(h3s.length).toBe(5);
    expect(h3s[0]).toBe('How Paws of L.A. Rescue Supports You');

    // Bulleted tip lists and disclaimer note
    expect(await article.locator('ul').count()).toBeGreaterThanOrEqual(5);
    await expect(article.locator('aside').first()).toContainText('Psst:');

    // No dead legacy plain-text footer CTA
    const bodyText = await article.innerText();
    expect(bodyText).not.toContain('HERE !');
    expect(bodyText).not.toContain('· email us:');

    // Interactive Ask Gizmo CTA card
    await expect(article.getByRole('link', { name: 'Apply to Foster' })).toHaveAttribute(
      'href',
      '/foster-application'
    );
    await expect(article.getByRole('link', { name: 'Ask Gizmo' })).toHaveAttribute(
      'href',
      '/faq-askgizmo'
    );
    await expect(article.getByRole('link', { name: '@pawsoflarescue', exact: true })).toHaveAttribute(
      'href',
      /instagram\.com\/pawsoflarescue/
    );
    await expect(article.getByRole('link', { name: 'info@pawsoflarescue.org' })).toHaveAttribute(
      'href',
      'mailto:info@pawsoflarescue.org'
    );
  });

  test('reasonstoadoptaseniordog fixes copy, renders headings, tag pills, and adoption CTA', async ({
    page,
  }) => {
    await page.goto('/post/reasonstoadoptaseniordog');
    const article = page.locator('article');
    await expect(article).toContainText('four reasons');
    await expect(article).not.toContainText('five reasons');
    await expect(article.getByRole('heading', { name: '1. They’ll know the Ropes' })).toBeVisible();
    await expect(article.getByRole('heading', { name: '4. So Much Love to Give' })).toBeVisible();
    await expect(article.getByText('Frosted Face', { exact: true })).toBeVisible();
    await expect(article.getByText('Senior Dog', { exact: true })).toBeVisible();
    await expect(article.getByRole('link', { name: 'Apply to Adopt' })).toHaveAttribute(
      'href',
      '/adopt'
    );
    await expect(article.getByRole('link', { name: 'Adoptable Dogs' })).toHaveAttribute(
      'href',
      '/adoptabledogs'
    );
  });

  test('handles bullets, Spanish Q&A blockquotes, and italic author signatures across post types', async ({
    page,
  }) => {
    await page.goto('/post/tnt-place');
    await expect(page.locator('article ul').first()).toBeVisible();
    expect(await page.locator('article ul').count()).toBeGreaterThanOrEqual(4);

    await page.goto('/post/askgizmo-esp-max-neo');
    await expect(page.locator('article blockquote')).toContainText('Cayley');

    await page.goto('/post/my-fosterfail-story');
    await expect(page.locator('article ul')).toHaveCount(0);
    await expect(page.locator('article')).toContainText('— Chalisse O.');
  });

  test('restores original inline links with first-mention deduplication and zero false positives', async ({
    page,
  }) => {
    // gizmoanswered-1 Click HERE
    await page.goto('/post/gizmoanswered-1');
    await expect(page.locator('article p a', { hasText: /^HERE$/ })).toHaveAttribute(
      'href',
      'https://gethuan.com/pet-trackers-which-should-you-choose/'
    );

    // gizmoanswered-vetcbd: location finder HERE + VETCBD linked once
    await page.goto('/post/gizmoanswered-vetcbd');
    await expect(page.locator('article p a', { hasText: /^HERE$/ })).toHaveAttribute(
      'href',
      'https://vetcbd.com/locations'
    );
    await expect(
      page.locator('article p a').filter({ hasText: /^VETCBD$/i })
    ).toHaveCount(1);
    await expect(
      page.locator('article p a', { hasText: 'California Veterinary Medical Board' })
    ).toHaveAttribute('href', /vmb\.ca\.gov/);

    // tnt-foxtails: disambiguated Sylvia IG vs Lusiana YT "here" links + IG TV
    await page.goto('/post/tnt-foxtails');
    const hereHrefs = await page
      .locator('article p a')
      .filter({ hasText: /^here$/i })
      .evaluateAll((els) => els.map((e) => e.getAttribute('href')));
    expect(hereHrefs).toContain('https://www.instagram.com/dogupinthisbitch/');
    expect(hereHrefs).toContain('https://www.youtube.com/c/LusiLin');
    await expect(page.locator('article p a', { hasText: 'IG TV' })).toHaveAttribute(
      'href',
      /instagram\.com\/pawsoflarescue/
    );

    // whyfosteradog: external citations + native internal routes
    await page.goto('/post/whyfosteradog');
    await expect(page.locator('article p a', { hasText: 'application' })).toHaveAttribute(
      'href',
      '/foster-application'
    );
    await expect(page.locator('article p a', { hasText: 'donating' })).toHaveAttribute(
      'href',
      '/donate'
    );

    // indooractivities: "treat" linked once + Paws social links
    await page.goto('/post/indooractivities');
    await expect(
      page.locator('article p a, article li a').filter({ hasText: /^treat$/i })
    ).toHaveCount(1);
    await expect(page.locator('article p a', { hasText: 'Instagram' })).toHaveAttribute(
      'href',
      /instagram\.com\/pawsoflarescue/
    );
    await expect(page.locator('article p a', { hasText: 'Facebook' })).toHaveAttribute(
      'href',
      /facebook\.com\/pawsoflarescue/
    );

    // 2022holidaydogphotos: Instagram @handles linked, no false Paws link on partner Fit Dog
    await page.goto('/post/2022holidaydogphotos');
    for (const handle of ['@petco', '@maxandneo', '@nulopetfood', '@hishamdahud']) {
      await expect(page.locator('article p a', { hasText: handle })).toHaveAttribute(
        'href',
        `https://www.instagram.com/${handle.slice(1)}/`
      );
    }

    // biggiesmalls-success-story: obsessively.Continue never triggers a false domain link
    await page.goto('/post/biggiesmalls-success-story');
    const falseLinks = await page
      .locator('article p a[href*="obsessively"]')
      .count();
    expect(falseLinks).toBe(0);
  });

  test('virtuallyvolunteer links Facebook and Instagram inside Engage with us socially card', async ({
    page,
  }) => {
    await page.goto('/virtuallyvolunteer');
    const main = page.locator('main');
    await expect(main.getByRole('link', { name: 'Facebook', exact: true })).toHaveAttribute(
      'href',
      /facebook\.com\/pawsoflarescue/
    );
    await expect(main.getByRole('link', { name: 'Instagram', exact: true })).toHaveAttribute(
      'href',
      /instagram\.com\/pawsoflarescue/
    );
  });
});

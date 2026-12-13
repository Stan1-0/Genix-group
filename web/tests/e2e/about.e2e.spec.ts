import { expect, test } from '@playwright/test'

const HUB = 'http://localhost:3000'
const HU = 'http://homeupgrades.localhost:3000'

test('hub /about: headings, three businesses, find-us facts, metadata', async ({ page }) => {
  await page.goto(`${HUB}/about`)
  await expect(page.locator('h1')).toHaveText('One group. Three crews. One standard of work.')
  await expect(page.locator('main h2')).toHaveText(['Three businesses, one standard', 'Find us'])
  await expect(page.locator('.about-biz')).toHaveCount(3)
  await expect(page.locator('.about-biz h3 a')).toHaveText(['Genix Logistics', 'Genix Home Upgrade', 'Genix Multimedia'])
  const hrefs = await page.$$eval('.about-biz h3 a', (as) => as.map((a) => (a as HTMLAnchorElement).href))
  expect(hrefs[0]).toMatch(/^http:\/\/logistics\.localhost:3000\/?$/)
  expect(hrefs[1]).toMatch(/^http:\/\/homeupgrades\.localhost:3000\/?$/)
  expect(hrefs[2]).toMatch(/^http:\/\/multimedia\.localhost:3000\/?$/)
  await expect(page.locator('.about-cta')).toHaveAttribute('href', '/contact')
  await expect(page.locator('.facts a[href^="mailto:"]')).toBeVisible()
  await expect(page.locator('main#main')).toHaveCount(1)
  expect(await page.title()).toBe('About | The Genix Group')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${HUB}/about`)
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0)
})

for (const host of ['logistics', 'multimedia']) {
  test(`${host}.localhost /about is a 404`, async ({ page }) => {
    const res = await page.goto(`http://${host}.localhost:3000/about`)
    expect(res?.status()).toBe(404)
  })
}

test('no sideways scroll at 320 px and the rows stack', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(`${HUB}/about`)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  const cols = await page.locator('.about-biz').first().evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
  expect(cols).toBe(1)
})

test('the hub and Home Upgrade sitemaps list it, Logistics does not', async ({ page }) => {
  await page.goto(`${HUB}/sitemap.xml`)
  expect(await page.content()).toContain('/about')
  await page.goto(`${HU}/sitemap.xml`)
  expect(await page.content()).toContain(`${HU}/about`)
  await page.goto('http://logistics.localhost:3000/sitemap.xml')
  expect(await page.content()).not.toContain('/about')
})

test.describe('Home Upgrade /about', () => {
  test('story, services, where we work, call to action and metadata', async ({ page }) => {
    await page.goto(`${HU}/about`)
    await expect(page.locator('h1')).toHaveText('From blueprint to beautiful.')
    await expect(page.locator('main h2')).toHaveText(['What we do', 'Where we work'])
    await expect(page.locator('.about-story p').first()).toHaveText(/^Genix Home Upgrade is a San Diego home improvement company/)
    await expect(page.locator('.about-story p')).toHaveCount(4)
    await expect(page.locator('.about-svc a')).toHaveText([/^Accent walls/, /^Custom TV units/, /^Outdoor builds/, /^Handyman services/])
    const cta = page.locator('.about-cta')
    await expect(cta).toHaveText('Contact us to plan your upgrade.')
    await expect(cta).toHaveAttribute('href', '/contact')
    await expect(page.locator('.contact-card')).toContainText('San Diego and Chula Vista')
    await expect(page.locator('main#main')).toHaveCount(1)
    expect(await page.title()).toBe('About | Genix Home Upgrade')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${HU}/about`)
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0)
  })

  test('the call to action reaches the contact form', async ({ page }) => {
    await page.goto(`${HU}/about`)
    await page.locator('.about-cta').click()
    await expect(page).toHaveURL(`${HU}/contact`)
    await expect(page.locator('h1')).toBeVisible()
  })

  test('no sideways scroll at 320 px; services stack', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto(`${HU}/about`)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
    const cols = await page.locator('.about-svc').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
    expect(cols).toBe(1)
  })

  test('phone: the pinned quote bar waits for the hero, then goes to /contact', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${HU}/about`)
    const bar = page.getByTestId('quote-bar')
    await expect(bar).toHaveAttribute('data-off', 'true')
    // The narrative is long on a phone: scroll until the whole hero is above the top edge.
    await page.evaluate(() => scrollTo(0, document.querySelector('.about-hero')!.getBoundingClientRect().bottom + scrollY + 40))
    await expect(bar).toHaveAttribute('data-off', 'false')
    await expect(bar.locator('a.btn-gold')).toHaveAttribute('href', '/contact')
  })
})

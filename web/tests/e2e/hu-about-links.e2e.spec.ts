import { expect, test } from '@playwright/test'

const HU = 'http://homeupgrades.localhost:3000'

test('Home Upgrade header and footer link to /about', async ({ page }) => {
  await page.goto(`${HU}/`)
  const nav = page.locator('nav#nav a', { hasText: /^About$/ })
  await expect(nav).toHaveCount(1)
  await expect(nav).toHaveAttribute('href', '/about')
  const foot = page.locator('footer a', { hasText: /^About$/ })
  await expect(foot).toHaveCount(1)
  await expect(foot).toHaveAttribute('href', '/about')
  await nav.click()
  await expect(page).toHaveURL(`${HU}/about`)
  await expect(page.locator('h1')).toBeVisible()
})

test('the nav keeps its order with About before Contact', async ({ page }) => {
  await page.goto(`${HU}/about`)
  const labels = await page.locator('nav#nav a:not(.nav-extra)').allTextContents()
  expect(labels.map((l) => l.trim())).toEqual(['Services', 'Our work', 'How we work', 'About', 'Contact'])
})

test('on a phone the menu opens and About works', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${HU}/`)
  await page.getByRole('button', { name: 'Open menu' }).click()
  const about = page.locator('nav#nav a', { hasText: /^About$/ })
  await expect(about).toBeVisible()
  await about.click()
  await expect(page).toHaveURL(`${HU}/about`)
  await expect(page.locator('h1')).toBeVisible()
})

test('Logistics has no About link', async ({ page }) => {
  await page.goto('http://logistics.localhost:3000/')
  await expect(page.locator('a[href="/about"]')).toHaveCount(0)
})

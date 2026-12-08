import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function createProfile(page: Page) {
  await page.goto('/')
  await page.getByRole('link', { name: 'Create profile' }).click()
  await page.getByLabel('First name').fill('Example')
  await page.getByLabel('Last name').fill('Applicant')
  await page.getByLabel('Province or territory').selectOption('BC')
  await page.getByLabel('City', { exact: true }).fill('Example City')
  await page.getByLabel('Permanent resident since').fill('2022-05-01')
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByText('Profile saved.')).toBeVisible()
}

const dashboardLink = (page: Page) =>
  page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Dashboard' })

test('reads both records on return, observes updates across tabs, and retains them on reload', async ({ page, context }) => {
  await page.clock.setFixedTime(new Date('2026-12-06T12:00:00'))
  await createProfile(page)
  await dashboardLink(page).click()
  await expect(page.getByText('Example City, British Columbia')).toBeVisible()
  await expect(page.getByText('Permanent resident since 2022-05-01')).toBeVisible()
  await expect(page.getByText('No application recorded')).toBeVisible()
  await page.getByRole('link', { name: 'Edit profile' }).click()
  await page.getByLabel('City', { exact: true }).fill('Example Harbour')
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByText('Profile saved.')).toBeVisible()
  await dashboardLink(page).click()
  await expect(page.getByText('Example Harbour, British Columbia')).toBeVisible()
  await page.getByRole('link', { name: 'Create application' }).click()
  await page.getByRole('button', { name: 'Create application' }).click()
  await page.getByLabel('Target application date').fill('2026-12-08')
  await page.getByRole('button', { name: 'Save application' }).click()
  await expect(page.getByText('Application saved.')).toBeVisible()
  await dashboardLink(page).click()
  await expect(page.getByText('2 days until your target date')).toBeVisible()
  await expect(page.getByText('Adult citizenship grant')).toBeVisible()
  await expect(page.getByText('Draft', { exact: true })).toBeVisible()

  const writer = await context.newPage()
  await writer.clock.setFixedTime(new Date('2026-12-06T12:00:00'))
  await writer.goto('/application')
  await writer.getByRole('button', { name: 'Edit application' }).click()
  await writer.getByLabel('Target application date').fill('2026-12-09')
  await writer.getByLabel('Application status').selectOption('preparing')
  await writer.getByRole('button', { name: 'Save application' }).click()
  await expect(page.getByText('3 days until your target date')).toBeVisible()
  await expect(page.getByText('Preparing', { exact: true })).toBeVisible()

  await writer.getByRole('button', { name: 'Edit application' }).click()
  await writer.getByLabel('Application status').selectOption('submitted')
  await writer.getByLabel('Submitted date').fill('2026-12-06')
  await writer.getByLabel('UCI').fill('SYNTHETIC-DO-NOT-SHOW')
  await writer.getByRole('button', { name: 'Save application' }).click()
  await expect(page.getByText('Recorded submission date: 2026-12-06')).toBeVisible()
  await expect(page.getByText('3 days until your target date')).toHaveCount(0)
  await page.reload()
  await expect(page.getByText('Submitted', { exact: true })).toBeVisible()
  await expect(page.getByText('SYNTHETIC-DO-NOT-SHOW')).toHaveCount(0)

  await page.getByRole('button', { name: 'Theme · System' }).click()
  await page.getByRole('button', { name: 'Theme · Light' }).click()
  await page.getByRole('button', { name: 'Language · English' }).click()
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(page.getByText('기록된 제출일: 2026-12-06')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('link', { name: '신청 기록 보기' }).click()
  await expect(page).toHaveURL('/application')
})

test('offers a real retry after a failed database read', async ({ page }) => {
  await page.addInitScript(() => {
    const openCursor = IDBObjectStore.prototype.openCursor
    const getAll = IDBObjectStore.prototype.getAll
    let fail = true
    function failOnce(store: IDBObjectStore) {
      if (store.name === 'profiles' && fail) {
        fail = false
        throw new DOMException('Synthetic read error', 'UnknownError')
      }
    }
    IDBObjectStore.prototype.openCursor = function (...args: Parameters<typeof openCursor>) {
      failOnce(this)
      return openCursor.apply(this, args)
    }
    IDBObjectStore.prototype.getAll = function (...args: Parameters<typeof getAll>) {
      failOnce(this)
      return getAll.apply(this, args)
    }
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('Dashboard records could not be loaded')
  await expect(page.getByText('No application recorded')).toHaveCount(0)
  await page.getByRole('button', { name: 'Retry loading dashboard' }).click()
  await expect(page.getByRole('link', { name: 'Create profile' })).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test.describe('local midnight across a daylight-saving transition', () => {
  test.use({ timezoneId: 'America/Vancouver' })

  test('refreshes the countdown without a reload or write', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-03-08T12:00:00-07:00') })
    await createProfile(page)
    await dashboardLink(page).click()
    await page.getByRole('link', { name: 'Create application' }).click()
    await page.getByRole('button', { name: 'Create application' }).click()
    await page.getByLabel('Target application date').fill('2026-03-09')
    await page.getByRole('button', { name: 'Save application' }).click()
    await expect(page.getByText('Application saved.')).toBeVisible()
    await dashboardLink(page).click()
    await expect(page.getByText('1 day until your target date')).toBeVisible()
    await page.clock.fastForward(12 * 60 * 60 * 1000)
    await expect(page.getByText('Your target date is today')).toBeVisible()
  })
})

import { chromium, expect, test } from '@playwright/test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('dashboard links to creation and shows the saved profile without changing application status', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('No applicant profile yet')).toBeVisible()
  await page.getByRole('link', { name: 'Create profile' }).click()
  await expect(page.getByRole('heading', { name: 'Create profile' })).toBeVisible()
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByText('Enter a name.')).toHaveCount(2)
  await expect(page.getByLabel('First name')).toBeFocused()
  await page.getByLabel('First name').fill('  연습 Anne-Marie  ')
  await page.getByLabel('Last name').fill("O'Example")
  await expect(page.getByLabel('Province or territory').locator('option')).toHaveCount(14)
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByRole('status')).toHaveText('Profile saved.')
  await expect(page.getByRole('heading', { name: "연습 Anne-Marie O'Example" })).toBeVisible()
  await expect(page.getByText('Not set', { exact: true })).toHaveCount(7)
  await page.reload()
  await page.getByRole('button', { name: 'Edit profile' }).click()
  await page.getByLabel('Province or territory').selectOption('YT')
  await page.getByLabel('City').fill('Example City')
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByText('Yukon', { exact: true })).toBeVisible()
  await expect(page.getByText('Example City', { exact: true })).toBeVisible()
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Dashboard' }).click()
  await expect(page.getByText("연습 Anne-Marie O'Example")).toBeVisible()
  await expect(page.getByRole('link', { name: 'View profile' })).toBeVisible()
  await expect(page.getByText('No application recorded')).toBeVisible()
})

test('protects drafts on cancel, router navigation, and reload', async ({ page }) => {
  await page.goto('/profile')
  await page.getByRole('button', { name: 'Create profile' }).click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByText('No applicant profile yet')).toBeVisible()
  await page.getByRole('button', { name: 'Create profile' }).click()
  const firstName = page.getByLabel('First name')
  await firstName.fill('Example')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByText('You have unsaved changes.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Keep editing' }).click()
  await expect(firstName).toHaveValue('Example')
  const dashboard = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Dashboard' })
  await dashboard.click()
  await expect(page).toHaveURL('/profile')
  await page.getByRole('button', { name: 'Keep editing' }).click()
  await expect(firstName).toHaveValue('Example')
  expect(await page.evaluate(() => {
    const event = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(event)
    return event.defaultPrevented
  })).toBe(true)
  await expect(firstName).toHaveValue('Example')
  await dashboard.click()
  await page.getByRole('button', { name: 'Discard changes' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByText('No applicant profile yet')).toBeVisible()
})

for (const { timezoneId, day, tomorrow } of [
  { timezoneId: 'America/Vancouver', day: '2026-12-03', tomorrow: '2026-12-04' },
  { timezoneId: 'Asia/Seoul', day: '2026-12-04', tomorrow: '2026-12-05' },
]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId })
    test('compares date-only values with the browser calendar day', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-12-04T00:30:00Z'))
      await page.goto('/profile')
      await page.getByRole('button', { name: 'Create profile' }).click()
      await page.getByLabel('First name').fill('Example')
      await page.getByLabel('Last name').fill('Calendar')
      await page.getByLabel('Date of birth').fill('2000-02-29')
      await page.getByLabel('Permanent resident since').fill(tomorrow)
      await page.getByLabel('First arrival date').fill('2000-02-28')
      await page.getByRole('button', { name: 'Save profile' }).click()
      await expect(page.getByText('The date cannot be in the future.')).toBeVisible()
      await expect(page.getByText('The date cannot be before the date of birth.')).toBeVisible()
      await page.getByLabel('Permanent resident since').fill(day)
      await page.getByLabel('First arrival date').fill('2020-01-01')
      await page.getByRole('button', { name: 'Save profile' }).click()
      await expect(page.getByText(day, { exact: true })).toBeVisible()
      await page.reload()
      await expect(page.getByText(day, { exact: true })).toBeVisible()
      await expect(page.getByText('2000-02-29', { exact: true })).toBeVisible()
    })
  })
}

test('mobile Korean profile and dark theme persist through a full Chromium restart', async ({ baseURL }) => {
  const directory = await mkdtemp(join(tmpdir(), 'tracker-profile-'))
  const options = { baseURL, viewport: { width: 375, height: 812 } }
  try {
    const first = await chromium.launchPersistentContext(directory, options)
    try {
      const page = first.pages()[0]
      await page.goto('/settings')
      await page.getByLabel('Theme', { exact: true }).selectOption('dark')
      await page.getByLabel('Language', { exact: true }).selectOption('ko')
      await expect(page.locator('html')).toHaveAttribute('lang', 'ko')
      await page.goto('/profile')
      await page.getByRole('button', { name: '프로필 만들기' }).click()
      await page.getByRole('button', { name: '프로필 저장' }).click()
      await expect(page.getByText('이 항목을 입력하세요.')).toHaveCount(2)
      await page.getByLabel('이름', { exact: true }).fill('연습')
      await page.getByLabel('성', { exact: true }).fill('예시')
      await page.getByLabel('주 또는 준주').selectOption('NT')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
      await page.getByRole('button', { name: '프로필 저장' }).click()
      await expect(page.getByText('프로필이 저장되었습니다.')).toBeVisible()
    } finally {
      await first.close()
    }
    const second = await chromium.launchPersistentContext(directory, options)
    try {
      const page = second.pages()[0]
      await page.goto('/profile')
      await expect(page.getByRole('heading', { name: '연습 예시' })).toBeVisible()
      await expect(page.getByText('노스웨스트 준주')).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    } finally {
      await second.close()
    }
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

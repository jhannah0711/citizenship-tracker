import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function createApplicant(page: Page) {
  await page.goto('/profile')
  await page.getByRole('button', { name: 'Create profile' }).click()
  await page.getByLabel('First name').fill('Example')
  await page.getByLabel('Last name').fill('Applicant')
  await page.getByLabel('Permanent resident since').fill('2024-01-01')
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByText('Profile saved.')).toBeVisible()
  await page.goto('/application')
}

test('requires a profile and links to profile management', async ({ page }) => {
  await page.goto('/application')
  await expect(page.getByText('Create an applicant profile before adding an application record.')).toBeVisible()
  await page.getByRole('main').getByRole('link', { name: 'Applicant Profile' }).click()
  await expect(page.getByRole('heading', { name: 'Applicant Profile' })).toBeVisible()
})

test('creates, reloads, validates, and updates an application', async ({ page }) => {
  await createApplicant(page)
  await expect(page.getByText('Linked applicant: Example Applicant')).toBeVisible()
  await page.getByRole('button', { name: 'Create application' }).click()
  await expect(page.getByLabel('Application status')).toHaveValue('draft')
  await page.getByLabel('Target application date').fill('2099-01-01')
  await page.getByRole('button', { name: 'Save application' }).click()
  await expect(page.getByText('Application saved.')).toBeVisible()
  await page.reload()
  await expect(page.getByText('2099-01-01')).toBeVisible()
  await page.getByRole('button', { name: 'Edit application' }).click()
  await page.getByLabel('Application status').selectOption('submitted')
  const submit = page.getByRole('button', { name: 'Save application' })
  await submit.click()
  await expect(page.getByText('Enter a submitted date for this status.')).toBeVisible()
  const date = page.getByLabel('Submitted date')
  for (const [value, error] of [
    ['2024-02-30', 'Enter a valid calendar date.'],
    ['2099-01-01', 'The submitted date cannot be in the future.'],
    ['2023-12-31', 'The submitted date cannot precede the permanent residency date.'],
  ]) {
    await date.fill(value)
    await submit.click()
    await expect(page.getByText(error)).toBeVisible()
    await expect(date).toHaveValue(value)
  }
  await date.fill('2024-01-01')
  await page.getByLabel('Application number').fill('  EXAMPLE-001  ')
  await submit.click()
  await expect(page.getByText('EXAMPLE-001', { exact: true })).toBeVisible()
  await expect(page.getByText('Submitted', { exact: true })).toBeVisible()
})

test('preserves a changed draft on cancel and navigation in Korean on mobile', async ({ page }) => {
  await createApplicant(page)
  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByRole('button', { name: 'Language · English' }).click()
  await page.getByRole('button', { name: '신청 기록 만들기' }).click()
  const notes = page.getByLabel('메모')
  await notes.fill('테스트 메모')
  await page.getByRole('button', { name: '취소', exact: true }).click()
  await page.getByRole('button', { name: '계속 수정' }).click()
  await expect(notes).toHaveValue('테스트 메모')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('button', { name: '메뉴 열기 또는 닫기' }).click()
  await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '대시보드' }).click()
  await expect(page).toHaveURL('/application')
  await page.getByRole('button', { name: '변경 사항 버리기' }).click()
  await expect(page).toHaveURL('/')
})

test('keeps input in the form when IndexedDB rejects the write', async ({ page }) => {
  await createApplicant(page)
  await page.evaluate(() => {
    const add = IDBObjectStore.prototype.add
    IDBObjectStore.prototype.add = function (...args: Parameters<typeof add>) {
      if (this.name === 'applications') {
        IDBObjectStore.prototype.add = add
        throw new DOMException('Synthetic storage failure', 'QuotaExceededError')
      }
      return add.apply(this, args)
    }
  })
  await page.getByRole('button', { name: 'Create application' }).click()
  await page.getByLabel('Notes').fill('Synthetic draft')
  await page.getByRole('button', { name: 'Save application' }).click()
  await expect(page.getByRole('alert')).toContainText('The application could not be saved')
  await expect(page.getByLabel('Notes')).toHaveValue('Synthetic draft')
  await page.getByRole('button', { name: 'Save application' }).click()
  await expect(page.getByText('Synthetic draft', { exact: true })).toBeVisible()
})

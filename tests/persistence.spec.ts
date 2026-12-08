import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function seed(page: Page) {
  await page.goto('/profile')
  await page.getByRole('button', { name: 'Create profile' }).click()
  await page.getByLabel('First name').fill('Example')
  await page.getByLabel('Last name').fill('Applicant')
  await page.getByLabel('Permanent resident since').fill('2020-01-01')
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByText('Profile saved.')).toBeVisible()
  await page.goto('/application')
  await page.getByRole('button', { name: 'Create application' }).click()
  await page.getByLabel('Submitted date').fill('2021-01-01')
  await page.getByRole('button', { name: 'Save application' }).click()
  await expect(page.getByText('Application saved.')).toBeVisible()
}

test('keeps the profile draft when a residency edit conflicts with the recorded submission', async ({ page }) => {
  await seed(page)
  await page.goto('/profile')
  await page.getByRole('button', { name: 'Edit profile' }).click()
  const date = page.getByLabel('Permanent resident since')
  await date.fill('2022-01-01')
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByRole('alert')).toContainText('The permanent residency date cannot come after')
  await expect(date).toHaveValue('2022-01-01')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('button', { name: 'Discard changes' }).click()
  await page.goto('/')
  await expect(page.getByText('Permanent resident since 2020-01-01')).toBeVisible()
  await expect(page.getByText('Recorded submission date: 2021-01-01')).toBeVisible()
})

test('rejects stale edits in two tabs and lets the user review each saved winner', async ({ page, context }) => {
  await seed(page)
  const other = await context.newPage()
  await page.goto('/profile')
  await other.goto('/profile')
  await page.getByRole('button', { name: 'Edit profile' }).click()
  await other.getByRole('button', { name: 'Edit profile' }).click()
  await page.getByLabel('City').fill('Winning City')
  await other.getByLabel('City').fill('Stale City')
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByText('Winning City')).toBeVisible()
  await other.getByRole('button', { name: 'Save profile' }).click()
  await expect(other.getByRole('alert')).toContainText('This record changed in another tab')
  await expect(other.getByLabel('City')).toHaveValue('Stale City')
  await other.getByRole('button', { name: 'Cancel' }).click()
  await other.getByRole('button', { name: 'Discard changes' }).click()
  await expect(other.getByText('Winning City')).toBeVisible()

  await page.goto('/application')
  await other.goto('/application')
  await page.getByRole('button', { name: 'Edit application' }).click()
  await other.getByRole('button', { name: 'Edit application' }).click()
  await page.getByLabel('Notes').fill('Winning note')
  await other.getByLabel('Notes').fill('Stale note')
  await page.getByRole('button', { name: 'Save application' }).click()
  await expect(page.getByText('Winning note')).toBeVisible()
  await other.getByRole('button', { name: 'Language · English' }).click()
  await other.getByRole('button', { name: '신청 기록 저장' }).click()
  await expect(other.getByRole('alert')).toContainText('다른 탭이나 편집 세션에서 이 기록을 변경했습니다.')
  await expect(other.getByLabel('메모')).toHaveValue('Stale note')
  await other.getByRole('button', { name: '취소', exact: true }).click()
  await other.getByRole('button', { name: '변경 사항 버리기' }).click()
  await other.reload()
  await expect(other.getByText('Winning note')).toBeVisible()
  await expect(other.locator('html')).toHaveAttribute('lang', 'ko')
})

test('retains updated profile, application and preferences after a persistent Chromium restart', async ({ baseURL }) => {
  const directory = await mkdtemp(join(tmpdir(), 'tracker-persistence-'))
  try {
    const first = await chromium.launchPersistentContext(directory, { baseURL })
    try {
      const page = first.pages()[0]
      await seed(page)
      await page.getByRole('button', { name: 'Edit application' }).click()
      await page.getByLabel('UCI').fill('000-TEST')
      await page.getByRole('button', { name: 'Save application' }).click()
      await expect(page.getByText('000-TEST')).toBeVisible()
      await page.goto('/profile')
      await page.getByRole('button', { name: 'Edit profile' }).click()
      await page.getByLabel('City').fill('Restart City')
      await page.getByRole('button', { name: 'Save profile' }).click()
      await expect(page.getByText('Restart City')).toBeVisible()
      await page.goto('/settings')
      await page.getByLabel('Theme', { exact: true }).selectOption('dark')
      await page.getByLabel('Language', { exact: true }).selectOption('ko')
      await expect(page.locator('html')).toHaveAttribute('lang', 'ko')
    } finally {
      await first.close()
    }

    const reopened = await chromium.launchPersistentContext(directory, { baseURL })
    try {
      const page = reopened.pages()[0]
      await page.goto('/')
      await expect(page.getByText('Restart City')).toBeVisible()
      await expect(page.getByText('기록된 제출일: 2021-01-01')).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      await page.goto('/application')
      await expect(page.getByText('000-TEST')).toBeVisible()
    } finally {
      await reopened.close()
    }
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

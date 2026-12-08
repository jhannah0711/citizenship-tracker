import { chromium, expect, test } from '@playwright/test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('desktop navigation works, marks the current route, and handles unknown URLs without console errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/')
  const navigation = page.getByRole('navigation', { name: 'Main navigation' })
  const routes = [
    ['Dashboard', '/'], ['Applicant Profile', '/profile'], ['Eligibility', '/eligibility'],
    ['Travel History', '/travel'], ['Documents', '/documents'], ['Application', '/application'],
    ['IRCC Status', '/ircc'], ['Citizenship Test', '/study'], ['Timeline', '/timeline'],
    ['Communication', '/communication'], ['Expenses', '/expenses'], ['Resources', '/resources'],
    ['Settings', '/settings'],
  ]
  for (const [title, path] of routes) {
    const link = navigation.getByRole('link', { name: title, exact: true })
    await link.click()
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible()
    await expect(link).toHaveAttribute('aria-current', 'page')
    await expect(navigation.locator('[aria-current="page"]')).toHaveCount(1)
  }
  await page.goto('/unknown')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.getByRole('link', { name: 'Back to dashboard' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible()
  expect(errors).toEqual([])
})

test('mobile menu opens and closes on navigation without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Toggle navigation' })
  const navigation = page.getByRole('navigation', { name: 'Main navigation' })
  await expect(navigation).toBeHidden()
  await menu.click()
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  await navigation.getByRole('link', { name: 'Travel History' }).click()
  await expect(page.getByRole('heading', { name: 'Travel History' })).toBeVisible()
  await expect(navigation).toBeHidden()
  await menu.click()
  await expect(navigation.getByRole('link', { name: 'Travel History' })).toHaveAttribute('aria-current', 'page')
  await navigation.getByRole('link', { name: 'Dashboard' }).click()
  await expect(page.getByText('Create an applicant profile.')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

test('toolbar toggles and settings work in both languages and survive reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/settings')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Theme · System' }).click()
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.getByLabel('Theme', { exact: true }).selectOption('dark')
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Language · English' }).click()
  await expect(page.getByRole('heading', { name: '설정' })).toBeVisible()
  await expect(html).toHaveAttribute('lang', 'ko')
  await page.reload()
  await expect(page.getByLabel('언어', { exact: true })).toHaveValue('ko')
  await expect(page.getByLabel('화면 모드', { exact: true })).toHaveValue('dark')
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.getByLabel('언어', { exact: true }).selectOption('en')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await page.getByLabel('Theme', { exact: true }).selectOption('system')
  await expect(page.getByRole('button', { name: 'Theme · System' })).toBeVisible()
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(html).toHaveAttribute('data-theme', 'dark')
})

test('preferences persist across a Chromium restart with the same profile', async ({ baseURL }) => {
  const directory = await mkdtemp(join(tmpdir(), 'citizenship-tracker-'))
  try {
    const first = await chromium.launchPersistentContext(directory, { baseURL })
    try {
      const page = first.pages()[0]
      await page.goto('/settings')
      await page.getByLabel('Theme', { exact: true }).selectOption('dark')
      await expect(page.getByRole('button', { name: 'Theme · Dark' })).toBeVisible()
      await page.getByLabel('Language', { exact: true }).selectOption('ko')
      await expect(page.getByRole('heading', { name: '설정' })).toBeVisible()
    } finally {
      await first.close()
    }
    const second = await chromium.launchPersistentContext(directory, { baseURL })
    try {
      const page = second.pages()[0]
      await page.goto('/settings')
      await expect(page.getByLabel('화면 모드', { exact: true })).toHaveValue('dark')
      await expect(page.getByLabel('언어', { exact: true })).toHaveValue('ko')
    } finally {
      await second.close()
    }
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

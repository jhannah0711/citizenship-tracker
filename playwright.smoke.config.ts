import { defineConfig, devices } from '@playwright/test'
import defaultConfig from './playwright.config.js'

export default defineConfig({
  ...defaultConfig,
  testMatch: 'browser-smoke.spec.ts',
  projects: [
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
})

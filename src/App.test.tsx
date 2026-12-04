import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { AppRoutes } from './App'

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('shows the dashboard and all seven empty states on the default route', async () => {
  render(<MemoryRouter><AppRoutes /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible()
  expect(within(screen.getByRole('navigation', { name: 'Main navigation' }))
    .getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
  for (const label of [
    'No application recorded', 'No checklist items yet', 'No presence data yet',
    'No documents tracked', 'No milestones recorded', 'No deadlines recorded', 'No actions recorded',
  ]) {
    expect(screen.getByText(label)).toBeVisible()
  }
  expect(await screen.findByRole('button', { name: 'Theme · System' })).toBeVisible()
})

test('shows the 404 page with a dashboard link', () => {
  render(<MemoryRouter initialEntries={['/unknown']}><AppRoutes /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute('href', '/')
})

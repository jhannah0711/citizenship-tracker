import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { profiles } from './services/profiles'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { appRoutes } from './routes'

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

test('shows the dashboard and the application and later-phase empty states on the default route', async () => {
  render(<RouterProvider router={createMemoryRouter(appRoutes)} />)
  expect(screen.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible()
  expect(within(screen.getByRole('navigation', { name: 'Main navigation' }))
    .getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
  expect(await screen.findByText('No application recorded')).toBeVisible()
  for (const label of [
    'No application recorded', 'No checklist items yet', 'No presence data yet',
    'No documents tracked', 'No milestones recorded', 'No deadlines recorded',
  ]) {
    expect(screen.getByText(label)).toBeVisible()
  }
  expect(await screen.findByRole('button', { name: 'Theme · System' })).toBeVisible()
})

test('shows the 404 page with a dashboard link', () => {
  render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/unknown'] })} />)
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute('href', '/')
})

test('retains the draft after a storage failure and lets the applicant retry', async () => {
  const user = userEvent.setup()
  const write = vi.spyOn(profiles, 'create').mockRejectedValueOnce(new Error('Synthetic write error'))
  try {
    render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/profile'] })} />)
    await user.click(await screen.findByRole('button', { name: 'Create profile' }))
    await user.type(screen.getByLabelText('First name'), 'Example')
    await user.type(screen.getByLabelText('Last name'), 'Test Applicant')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('The profile could not be saved')
    expect(screen.getByLabelText('First name')).toHaveValue('Example')
    expect(screen.getByLabelText('Last name')).toHaveValue('Test Applicant')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))
    expect(await screen.findByRole('heading', { name: 'Example Test Applicant' })).toBeVisible()
  } finally {
    write.mockRestore()
  }
})

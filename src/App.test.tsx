import { database } from './database/db'
import { toDraft } from './features/profile/profileFields'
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

afterEach(async () => {
  cleanup()
  vi.unstubAllGlobals()
  await database.profiles.clear()
  await database.applications.clear()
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


test('announces a missing submission date and returns keyboard focus after keeping a draft', async () => {
  await profiles.create(toDraft({ firstName: 'Synthetic', lastName: 'Applicant' }))
  const user = userEvent.setup()
  render(<RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/application'] })} />)
  await user.click(await screen.findByRole('button', { name: 'Create application' }))
  await user.selectOptions(screen.getByLabelText('Application status'), 'submitted')
  await user.click(screen.getByRole('button', { name: 'Save application' }))
  const date = screen.getByLabelText('Submitted date')
  expect(await screen.findByRole('alert')).toHaveTextContent('Enter a submitted date for this status.')
  expect(date).toHaveAccessibleDescription(/Enter a submitted date/)
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  const keep = screen.getByRole('button', { name: 'Keep editing' })
  expect(keep).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(screen.getByLabelText('Application status')).toHaveValue('submitted')
  expect(screen.queryByRole('button', { name: 'Keep editing' })).not.toBeInTheDocument()
})

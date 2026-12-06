import { createElement, lazy, Suspense } from 'react'
import type { RouteObject } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { navigation } from './constants/navigation'
import { Dashboard } from './pages/Dashboard'
import { NotFound } from './pages/NotFound'
import { Placeholder } from './pages/Placeholder'
import { SettingsPage } from './pages/Settings'
import './locales'

const profilePage = createElement(lazy(async () => ({ default: (await import('./pages/Profile')).ProfilePage })))

const applicationPage = createElement(lazy(async () => ({ default: (await import('./pages/ApplicationRecord')).ApplicationRecordPage })))

export const appRoutes: RouteObject[] = [{
  Component: AppShell,
  children: [
    { index: true, Component: Dashboard },
    { path: '/profile', element: <Suspense fallback={null}>{profilePage}</Suspense> },
    { path: '/application', element: <Suspense fallback={null}>{applicationPage}</Suspense> },
    { path: '/settings', Component: SettingsPage },
    ...navigation.filter(({ key }) => key !== 'dashboard' && key !== 'profile' && key !== 'settings' && key !== 'application')
      .map(({ key, path }) => ({ path, element: <Placeholder page={key} /> })),
    { path: '*', Component: NotFound },
  ],
}]

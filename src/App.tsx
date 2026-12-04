import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { navigation } from './constants/navigation'
import { usePreferences } from './hooks/usePreferences'
import { Dashboard } from './pages/Dashboard'
import { NotFound } from './pages/NotFound'
import { Placeholder } from './pages/Placeholder'
import { SettingsPage } from './pages/Settings'
import './locales'

export function AppRoutes() {
  const preferences = usePreferences()
  return <Routes>
    <Route element={<AppShell preferences={preferences} />}>
      <Route index element={<Dashboard />} />
      {navigation.filter(({ key }) => key !== 'dashboard' && key !== 'settings').map(({ key, path }) => (
        <Route key={key} path={path} element={<Placeholder page={key} />} />
      ))}
      <Route path="/settings" element={<SettingsPage preferences={preferences} />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
}

export default function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>
}

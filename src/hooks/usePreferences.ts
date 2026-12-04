import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useTranslation } from 'react-i18next'
import { defaults, settings } from '../services/settings'

export function usePreferences() {
  const { i18n } = useTranslation()
  const [saveFailed, setSaveFailed] = useState(false)
  const result = useLiveQuery(async () => {
    try {
      return { preferences: await settings.get(), readFailed: false }
    } catch {
      return { preferences: defaults, readFailed: true }
    }
  }, [])
  const { theme, language } = result?.preferences ?? defaults

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      document.documentElement.dataset.theme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = language
    void i18n.changeLanguage(language)
  }, [i18n, language])

  async function save(patch: Parameters<typeof settings.save>[0]) {
    setSaveFailed(false)
    try {
      await settings.save(patch)
    } catch {
      setSaveFailed(true)
    }
  }

  return { theme, language, save, loading: !result, readFailed: result?.readFailed, saveFailed }
}

export type Preferences = ReturnType<typeof usePreferences>

import { useOutletContext } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'
import { Card, PageHeader } from '../components/common/ui'
import type { Preferences } from '../hooks/usePreferences'
import type { Language, Theme } from '../types/records'

export function SettingsPage() {
  const preferences = useOutletContext<Preferences>()
  const { t } = useTranslation()
  const disabled = preferences.loading || preferences.readFailed

  return <>
    <PageHeader title={t('nav.settings')} description={t('descriptions.settings')} />
    <Card className="settings-card">
      <div className="setting-field">
        <label htmlFor="theme">{t('theme')}</label>
        <span className="select-wrap">
          <select id="theme" value={preferences.theme} disabled={disabled}
            onChange={event => void preferences.save({ theme: event.target.value as Theme })}>
            {(['light', 'dark', 'system'] as const).map(theme => <option key={theme} value={theme}>{t(`themes.${theme}`)}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </span>
      </div>
      <div className="setting-field">
        <label htmlFor="language">{t('language')}</label>
        <span className="select-wrap">
          <select id="language" value={preferences.language} disabled={disabled}
            onChange={event => void preferences.save({ language: event.target.value as Language })}>
            {(['en', 'ko'] as const).map(language => <option key={language} value={language} lang={language}>{t(`languages.${language}`)}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </span>
      </div>
    </Card>
  </>
}

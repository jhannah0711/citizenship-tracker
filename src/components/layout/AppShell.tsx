import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Languages, Leaf, Menu, Monitor, Moon, ShieldCheck, Sun, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { navigation, navigationGroups } from '../../constants/navigation'
import { usePreferences } from '../../hooks/usePreferences'
import { Badge, Button, ErrorState, LoadingState } from '../common/ui'

const themes = { light: Sun, dark: Moon, system: Monitor } as const
const nextTheme = { light: 'dark', dark: 'system', system: 'light' } as const

export function AppShell() {
  const preferences = usePreferences()
  const { t } = useTranslation()
  const location = useLocation()
  const [mobileLocationKey, setMobileLocationKey] = useState<string | null>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const menuOpen = mobileLocationKey === location.key
  const pathname = location.pathname.replace(/\/+$/, '').toLowerCase() || '/'
  const current = navigation.find(({ path }) => path === pathname)
  const title = current ? t(`nav.${current.key}`) : t('missing')
  const ThemeIcon = themes[preferences.theme]

  useEffect(() => {
    document.title = `${title} · ${t('brand')}`
  }, [t, title])

  return <div className="shell" onKeyDown={event => {
    if (menuOpen && event.key === 'Escape') {
      setMobileLocationKey(null)
      menuButton.current?.focus()
    }
  }}>
    <a className="skip" href="#main">{t('skip')}</a>
    <aside id="sidebar" className={`sidebar ${menuOpen ? 'is-open' : ''}`}>
      <Link className="brand" to="/" onClick={() => setMobileLocationKey(null)}>
        <span className="brand-icon"><Leaf size={22} aria-hidden="true" /></span>
        <span>{t('brand')}<small>{t('country')}</small></span>
      </Link>
      <nav aria-label={t('navigation')} className="side-nav">
        {navigationGroups.map(group => <div className="nav-group" key={group}>
          <p>{t(`groups.${group}`)}</p>
          {navigation.filter(item => item.group === group).map(({ key, path, icon: Icon }) => (
            <NavLink key={key} to={path} end onClick={() => setMobileLocationKey(null)}>
              <Icon size={18} aria-hidden="true" />{t(`nav.${key}`)}
            </NavLink>
          ))}
        </div>)}
      </nav>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <Button ref={menuButton} className="menu-button" aria-label={t('menu')} aria-controls="sidebar" aria-expanded={menuOpen}
          onClick={() => setMobileLocationKey(menuOpen ? null : location.key)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </Button>
        <nav className="breadcrumbs" aria-label={t('breadcrumbs')}>
          {current?.key !== 'dashboard' && <>
            <Link to="/">{t('nav.dashboard')}</Link><ChevronRight size={15} aria-hidden="true" />
          </>}
          <span aria-current="page">{title}</span>
        </nav>
        <div className="toolbar">
          <span className="storage-badge"><Badge><ShieldCheck size={15} aria-hidden="true" />{t('private')}</Badge></span>
          <Button aria-label={`${t('theme')} · ${t(`themes.${preferences.theme}`)}`}
            title={`${t('theme')} · ${t(`themes.${preferences.theme}`)}`}
            disabled={preferences.loading || preferences.readFailed}
            onClick={() => void preferences.save({ theme: nextTheme[preferences.theme] })}>
            <ThemeIcon size={18} aria-hidden="true" />
          </Button>
          <Button aria-label={`${t('language')} · ${t(`languages.${preferences.language}`)}`}
            title={`${t('language')} · ${t(`languages.${preferences.language}`)}`}
            disabled={preferences.loading || preferences.readFailed}
            onClick={() => void preferences.save({ language: preferences.language === 'en' ? 'ko' : 'en' })}>
            <Languages size={18} aria-hidden="true" /><span>{preferences.language.toUpperCase()}</span>
          </Button>
        </div>
      </header>
      <main className="main" id="main" tabIndex={-1}>
        {preferences.loading && <LoadingState>{t('loading')}</LoadingState>}
        {preferences.readFailed && <ErrorState>{t('readError')}</ErrorState>}
        {preferences.saveFailed && <ErrorState>{t('saveError')}</ErrorState>}
        <Outlet context={preferences} />
      </main>
      <footer>{t('independent')}</footer>
    </div>
  </div>
}

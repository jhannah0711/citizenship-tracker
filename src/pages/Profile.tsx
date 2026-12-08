import { useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader } from '../components/common/ui'
import { ProfileEditor } from '../features/profile/ProfileEditor'
import { fields, provinceCodes } from '../features/profile/profileFields'
import { useActiveProfile } from '../features/profile/useActiveProfile'
import type { ApplicantProfile } from '../types/records'

export function ProfilePage() {
  const { t } = useTranslation()
  const result = useActiveProfile()
  return <>
    <PageHeader title={t('nav.profile')} description={t('descriptions.profile')} />
    {result ? <ProfileContent result={result} /> : <LoadingState>{t('profile.loading')}</LoadingState>}
  </>
}

function ProfileContent({ result }: { result: NonNullable<ReturnType<typeof useActiveProfile>> }) {
  const { t } = useTranslation()
  const { state } = useLocation()
  const [editing, setEditing] = useState<{ profile: ApplicantProfile | null } | undefined>(() =>
    !result.failed && (result.profile ? state?.editProfile : state?.createProfile)
      ? { profile: result.profile }
      : undefined,
  )
  const [saved, setSaved] = useState<ApplicantProfile>()
  const current = result.profile
  const profile = saved && (!current || saved.updatedAt > current.updatedAt) ? saved : current

  return editing ? <ProfileEditor profile={editing.profile} onCancel={() => setEditing(undefined)}
      onSaved={record => {
        setSaved(record)
        setEditing(undefined)
      }} /> : <>
      {saved && <LoadingState>{t('profile.saved')}</LoadingState>}
      {result.failed && <ErrorState>{t('profile.readError')}</ErrorState>}
      {!result.failed && (profile ? <Card className="profile-card">
        <div className="profile-heading">
          <h2>{[profile.firstName, profile.lastName].filter(Boolean).join(' ') || t('nav.profile')}</h2>
          <Button onClick={() => setEditing({ profile })}>{t('profile.edit')}</Button>
        </div>
        <dl className="profile-grid profile-details">
          {fields.map(field => {
            const value = profile[field]
            const province = field === 'province' && provinceCodes.find(code => code === value)
            return <div key={field} className={field === 'notes' ? 'profile-wide' : undefined}>
              <dt>{t(`profile.fields.${field}`)}</dt>
              <dd>{province ? t(`profile.provinces.${province}`) : value || t('profile.unset')}</dd>
            </div>
          })}
        </dl>
      </Card> : <Card className="profile-card">
        <EmptyState title={t('profile.emptyTitle')} description={t('profile.emptyDescription')} />
        <Button className="profile-primary" onClick={() => setEditing({ profile: null })}>{t('profile.create')}</Button>
      </Card>)}
    </>
}

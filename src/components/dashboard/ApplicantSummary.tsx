import { Link } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card, ErrorState } from '../common/ui'
import { useActiveProfile } from '../../features/profile/useActiveProfile'

export function ApplicantSummary() {
  const { t } = useTranslation()
  const result = useActiveProfile()
  if (!result) return null

  const profile = result.profile
  const name = profile && [profile.firstName, profile.lastName].filter(Boolean).join(' ')

  return <Card className="dashboard-profile">
    <div className="card-heading">
      <span className="card-icon"><UserRound size={19} aria-hidden="true" /></span>
      <div>
        <h2>{t('nav.profile')}</h2>
        {!result.failed && <p className="profile-muted">{profile ? name || t('profile.incomplete') : t('profile.emptyTitle')}</p>}
      </div>
    </div>
    {result.failed ? <ErrorState>{t('profile.readError')}</ErrorState> :
      <Link className="button" to="/profile" state={profile ? undefined : { createProfile: true }}>{t(profile ? 'profile.view' : 'profile.create')}</Link>}
  </Card>
}

import { Link } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '../common/ui'
import { provinceCodes } from '../../features/profile/profileFields'
import type { ApplicantProfile } from '../../types/records'
import { isCalendarDate } from '../../utils/calendarDate'

export function ApplicantSummary({ profile }: { profile: ApplicantProfile | null }) {
  const { t } = useTranslation()
  const name = profile && [profile.firstName, profile.lastName].filter(Boolean).join(' ')
  const province = provinceCodes.find(code => code === profile?.province)
  const location = [profile?.city, province ? t(`profile.provinces.${province}`) : profile?.province].filter(Boolean).join(', ')
  const residence = profile?.permanentResidentSince

  return <Card className="dashboard-profile">
    <div className="card-heading">
      <span className="card-icon"><UserRound size={19} aria-hidden="true" /></span>
      <div>
        <h2>{t('nav.profile')}</h2>
        <p className="profile-muted">{profile ? name || t('profile.incomplete') : t('profile.emptyTitle')}</p>
        {location && <p className="profile-muted">{location}</p>}
        {residence && isCalendarDate(residence) &&
          <p className="profile-muted">{t('dashboard.residentSince', { date: residence })}</p>}
      </div>
    </div>
    <Link className="button" to="/profile" state={profile ? { editProfile: true } : { createProfile: true }}>
      {t(profile ? 'profile.edit' : 'profile.create')}
    </Link>
  </Card>
}

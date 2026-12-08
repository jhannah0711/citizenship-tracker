import { readErrorKey } from '../services/recordErrors'
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader } from '../components/common/ui'
import { ApplicationEditor } from '../features/application/ApplicationEditor'
import { optionalFields } from '../features/application/applicationFields'
import { applications } from '../services/applications'
import { profiles } from '../services/profiles'
import type { ApplicantProfile, Application } from '../types/records'

export function ApplicationRecordPage() {
  const { t } = useTranslation()
  const result = useLiveQuery(async () => {
    try {
      const applicant = await profiles.getActive()
      return { applicant, record: applicant ? await applications.getActive(applicant.id) : null, failed: false } as const
    } catch (error) {
      return { applicant: null, record: null, failed: true, errorKey: readErrorKey(error, 'applicationRecord.readError') } as const
    }
  }, [])
  const [editing, setEditing] = useState<{ applicant: ApplicantProfile; record: Application | null }>()
  const [saved, setSaved] = useState(false)
  const record = result?.record
  const activeApplicant = result?.applicant
  const applicant = editing && editing.applicant.id !== activeApplicant?.id ? editing.applicant : activeApplicant

  return <>
    <PageHeader title={t('nav.application')} description={t('applicationRecord.description')} />
    {!result && <LoadingState>{t('applicationRecord.loading')}</LoadingState>}
    {result?.failed && <ErrorState>{t(result.errorKey)}</ErrorState>}
    {applicant && <p className="profile-muted application-applicant">
      {t('applicationRecord.applicant', {
        name: [applicant.firstName, applicant.lastName].filter(Boolean).join(' ') || t('profile.incomplete'),
      })}
    </p>}
    {editing ? <ApplicationEditor
      applicant={applicant ?? editing.applicant} record={editing.record}
      onCancel={() => setEditing(undefined)}
      onSaved={() => {
        setSaved(true)
        setEditing(undefined)
      }}
    /> : result && !result.failed && (activeApplicant ? <>
      {saved && <LoadingState>{t('applicationRecord.saved')}</LoadingState>}
      {record ? <Card className="profile-card">
        <div className="profile-heading">
          <h2>{t('applicationRecord.title')}</h2>
          <Button onClick={() => setEditing({ applicant: activeApplicant, record })}>{t('applicationRecord.edit')}</Button>
        </div>
        <dl className="profile-grid profile-details">
          <div><dt>{t('applicationRecord.fields.applicationType')}</dt><dd>{t(`applicationRecord.values.${record.applicationType}`)}</dd></div>
          <div><dt>{t('applicationRecord.fields.status')}</dt><dd>{t(`applicationRecord.values.${record.status}`)}</dd></div>
          {optionalFields.map(field => <div key={field} className={field === 'notes' ? 'profile-wide' : undefined}>
            <dt>{t(`applicationRecord.fields.${field}`)}</dt><dd>{record[field] || t('profile.unset')}</dd>
          </div>)}
        </dl>
      </Card> : <Card className="profile-card">
        <EmptyState title={t('applicationRecord.empty')} description={t('applicationRecord.emptyDescription')} />
        <Button className="profile-primary" onClick={() => setEditing({ applicant: activeApplicant, record: null })}>
          {t('applicationRecord.create')}
        </Button>
      </Card>}
    </> : <Card className="profile-card">
      <EmptyState title={t('profile.emptyTitle')} description={t('applicationRecord.profileRequired')} />
      <div><Link className="button" to="/profile">{t('nav.profile')}</Link></div>
    </Card>)}
  </>
}

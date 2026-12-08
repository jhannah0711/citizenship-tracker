import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Card, ErrorState } from '../../components/common/ui'
import { DiscardConfirmation } from '../../components/common/DiscardConfirmation'
import { RecordError } from '../../services/recordErrors'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import {
  ActiveApplicationExistsError, ApplicationValidationError, MissingApplicantError, applications,
} from '../../services/applications'
import { applicationStatuses, applicationTypes } from '../../types/records'
import type { ApplicantProfile, Application } from '../../types/records'
import { optionalFields, toApplicationDraft, validateApplication } from './applicationFields'
import type { ApplicationErrors, ApplicationField } from './applicationFields'

const fields = ['applicationType', 'status', ...optionalFields] as const

export function ApplicationEditor({ applicant, record, onSaved, onCancel }: {
  applicant: ApplicantProfile
  record: Application | null
  onSaved: (record: Application) => void
  onCancel: () => void
}) {
  const { t } = useTranslation()
  const [initial] = useState(() => toApplicationDraft(record ?? undefined))
  const [draft, setDraft] = useState(initial)
  const [errors, setErrors] = useState<ApplicationErrors>({})
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)
  const submitting = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const guard = useUnsavedChanges(fields.some(field => draft[field] !== initial[field]), saving, onCancel)

  function change(field: ApplicationField, value: string) {
    setDraft(previous => ({ ...previous, [field]: value }))
    setErrors(previous => ({ ...previous, [field]: undefined }))
  }

  function showErrors(next: ApplicationErrors) {
    setErrors(next)
    const field = fields.find(key => next[key])
    requestAnimationFrame(() => {
      if (field) form.current?.querySelector<HTMLElement>(`#application-${field}`)?.focus()
    })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || guard.showConfirmation) return
    setSaveError('')
    const next = validateApplication(draft, applicant.permanentResidentSince)
    if (Object.keys(next).length) {
      showErrors(next)
      return
    }
    setErrors({})
    submitting.current = true
    setSaving(true)
    try {
      const saved = record
        ? await applications.update(record.id, applicant.id, draft, record.revision)
        : await applications.create(applicant.id, draft)
      onSaved(saved)
    } catch (error) {
      if (error instanceof ApplicationValidationError) showErrors(error.fields)
      else if (error instanceof ActiveApplicationExistsError) setSaveError('applicationRecord.duplicate')
      else if (error instanceof MissingApplicantError) setSaveError('applicationRecord.missingApplicant')
      else if (error instanceof RecordError) setSaveError(`records.${error.code}`)
      else setSaveError('applicationRecord.saveError')
    } finally {
      setSaving(false)
      submitting.current = false
    }
  }

  return <Card className="profile-card">
    <h2>{t(record ? 'applicationRecord.edit' : 'applicationRecord.create')}</h2>
    {saveError && <ErrorState>{t(saveError)}</ErrorState>}
    <form ref={form} noValidate autoComplete="off" onSubmit={event => void submit(event)}>
      <fieldset disabled={saving || guard.showConfirmation} className="profile-grid">
        {fields.map(field => {
          const id = `application-${field}`
          const error = errors[field]
          const isDate = field === 'submittedDate' || field === 'targetApplicationDate'
          const props = {
            id, name: field, value: draft[field],
            'aria-invalid': error ? true : undefined,
            'aria-describedby': [isDate && 'application-date-format', error && `${id}-error`].filter(Boolean).join(' ') || undefined,
          }
          const options = field === 'applicationType' ? applicationTypes : applicationStatuses
          return <div key={field} className={field === 'notes' ? 'profile-field profile-wide' : 'profile-field'}>
            <label htmlFor={id}>{t(`applicationRecord.fields.${field}`)}</label>
            {field === 'applicationType' || field === 'status'
              ? <select {...props} onChange={event => change(field, event.target.value)}>
                {options.map(option => <option key={option} value={option}>{t(`applicationRecord.values.${option}`)}</option>)}
              </select>
              : field === 'notes'
                ? <textarea {...props} rows={4} onChange={event => change(field, event.target.value)} />
                : <input {...props} placeholder={isDate ? 'YYYY-MM-DD' : undefined}
                  onChange={event => change(field, event.target.value)} />}
            {error && <p id={`${id}-error`} className="field-error" role="alert">{t(`applicationRecord.validation.${error}`)}</p>}
          </div>
        })}
        <p id="application-date-format" className="profile-muted profile-wide">{t('applicationRecord.dateFormat')}</p>
        <div className="profile-actions profile-wide">
          <Button type="submit" className="profile-primary">{t(saving ? 'applicationRecord.saving' : 'applicationRecord.save')}</Button>
          <Button onClick={guard.cancel}>{t('profile.cancel')}</Button>
        </div>
      </fieldset>
    </form>
    <DiscardConfirmation guard={guard} onKeep={() => form.current?.querySelector('select')?.focus()} />
  </Card>
}

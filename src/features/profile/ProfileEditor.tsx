import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { RecordError } from '../../services/recordErrors'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { DiscardConfirmation } from '../../components/common/DiscardConfirmation'
import { useTranslation } from 'react-i18next'
import { Button, Card, ErrorState } from '../../components/common/ui'
import { ActiveProfileExistsError, ProfileValidationError, profiles } from '../../services/profiles'
import type { ApplicantProfile } from '../../types/records'
import { fields, profileFields, provinceCodes, toDraft, validateProfile } from './profileFields'
import type { ProfileErrors, ProfileField } from './profileFields'

export function ProfileEditor({ profile, onSaved, onCancel }: {
  profile: ApplicantProfile | null
  onSaved: (saved: ApplicantProfile) => void
  onCancel: () => void
}) {
  const { t } = useTranslation()
  const [initial] = useState(() => toDraft(profile ?? undefined))
  const [draft, setDraft] = useState(initial)
  const [invalidDates, setInvalidDates] = useState<ProfileErrors>({})
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [writeErrors, setWriteErrors] = useState<ProfileErrors>({})
  const submitting = useRef(false)
  const firstInput = useRef<HTMLInputElement>(null)
  const dirty = fields.some(field => draft[field] !== initial[field] || invalidDates[field])
  const guard = useUnsavedChanges(dirty, saving, onCancel)
  const errors = attempted ? { ...validateProfile(draft), ...invalidDates, ...writeErrors } : {}

  useEffect(() => {
    firstInput.current?.focus()
  }, [])

  function change(field: ProfileField, value: string, badInput = false) {
    setWriteErrors(previous => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    setDraft(previous => ({ ...previous, [field]: value }))
    if (profileFields[field] === 'date') {
      setInvalidDates(previous => {
        const next = { ...previous }
        if (badInput) next[field] = 'invalidDate'
        else delete next[field]
        return next
      })
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || guard.showConfirmation) return
    setAttempted(true)
    setSaveError(null)
    setWriteErrors({})
    const fieldErrors = { ...validateProfile(draft), ...invalidDates }
    for (const input of event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="date"]')) {
      if (input.validity.badInput) fieldErrors[input.name as ProfileField] = 'invalidDate'
    }
    setInvalidDates(previous => {
      const next = { ...previous }
      for (const field of fields) {
        if (fieldErrors[field] === 'invalidDate' && !draft[field]) next[field] = 'invalidDate'
      }
      return next
    })
    const firstError = fields.find(field => fieldErrors[field])
    if (firstError) {
      event.currentTarget.querySelector<HTMLElement>(`#profile-${firstError}`)?.focus()
      return
    }

    submitting.current = true
    setSaving(true)
    try {
      const saved = profile ? await profiles.update(profile.id, draft, profile.revision) : await profiles.create(draft)
      onSaved(saved)
    } catch (error) {
      if (error instanceof ProfileValidationError) setWriteErrors(error.fields)
      else if (error instanceof RecordError && error.code === 'residenceConflict') {
        setWriteErrors({ permanentResidentSince: 'afterSubmission' })
      } else if (error instanceof RecordError) setSaveError(`records.${error.code}`)
      else setSaveError(error instanceof ActiveProfileExistsError ? 'profile.alreadyExists' : 'profile.saveError')
    } finally {
      submitting.current = false
      setSaving(false)
    }
  }

  return <Card className="profile-card">
    <h2>{t(profile ? 'profile.edit' : 'profile.create')}</h2>
    <p className="profile-muted">{t('profile.requiredHint')}</p>
    {saveError && <ErrorState>{t(saveError)}</ErrorState>}
    <form noValidate onSubmit={event => void submit(event)}>
      <fieldset disabled={saving || guard.showConfirmation} className="profile-grid">
        {fields.map(field => {
          const id = `profile-${field}`
          const error = errors[field]
          const type = profileFields[field]
          const required = field === 'firstName' || field === 'lastName'
          const props = {
            id, name: field, value: draft[field],
            'aria-invalid': error ? true : undefined,
            'aria-describedby': error ? `${id}-error` : field === 'notes' ? `${id}-hint` : undefined,
          }
          return <div key={field} className={field === 'notes' ? 'profile-field profile-wide' : 'profile-field'}>
            <label htmlFor={id}>{t(`profile.fields.${field}`)}</label>
            {type === 'select' ? <select {...props} onChange={event => change(field, event.target.value)}>
              <option value="">{t('profile.unset')}</option>
              {provinceCodes.map(code => <option key={code} value={code}>{t(`profile.provinces.${code}`)}</option>)}
            </select> : type === 'textarea' ? <textarea {...props} rows={4}
              onChange={event => change(field, event.target.value)} /> :
              <input {...props} type={type} required={required} ref={field === 'firstName' ? firstInput : undefined}
                autoComplete={field === 'firstName' ? 'given-name' : field === 'lastName' ? 'family-name' : undefined}
                onInput={type === 'date' ? event => change(field, event.currentTarget.value, event.currentTarget.validity.badInput) : undefined}
                onChange={event => { if (type === 'text') change(field, event.target.value) }} />}
            {field === 'notes' && <p className="profile-muted" id={`${id}-hint`}>{t('profile.notesHint')}</p>}
            {error && <p id={`${id}-error`} className="field-error" role="alert">{t(`profile.validation.${error}`)}</p>}
          </div>
        })}
        <div className="profile-actions profile-wide">
          <Button type="submit" className="profile-primary">{t(saving ? 'profile.saving' : 'profile.save')}</Button>
          <Button onClick={guard.cancel}>{t('profile.cancel')}</Button>
        </div>
      </fieldset>
    </form>
    <DiscardConfirmation guard={guard} onKeep={() => firstInput.current?.focus()} />
  </Card>
}

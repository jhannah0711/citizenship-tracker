import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useBeforeUnload, useBlocker } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button, Card, ErrorState } from '../../components/common/ui'
import { ActiveProfileExistsError, profiles } from '../../services/profiles'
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
  const [saveError, setSaveError] = useState<'saveError' | 'alreadyExists' | null>(null)
  const [cancelRequested, setCancelRequested] = useState(false)
  const submitting = useRef(false)
  const firstInput = useRef<HTMLInputElement>(null)
  const keepEditing = useRef<HTMLButtonElement>(null)
  const dirty = fields.some(field => draft[field] !== initial[field] || invalidDates[field])
  const blocker = useBlocker(dirty || saving)
  const showConfirmation = !saving && (cancelRequested || blocker.state === 'blocked')
  const errors = attempted ? { ...validateProfile(draft), ...invalidDates } : {}

  useEffect(() => {
    firstInput.current?.focus()
  }, [])

  useEffect(() => {
    if (showConfirmation) keepEditing.current?.focus()
  }, [showConfirmation])

  useBeforeUnload(event => {
    if (!dirty && !saving) return
    event.preventDefault()
    event.returnValue = true
  })

  function change(field: ProfileField, value: string, badInput = false) {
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
    if (submitting.current || showConfirmation) return
    setAttempted(true)
    setSaveError(null)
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
      const saved = profile ? await profiles.update(profile.id, draft) : await profiles.create(draft)
      onSaved(saved)
    } catch (error) {
      setSaveError(error instanceof ActiveProfileExistsError ? 'alreadyExists' : 'saveError')
    } finally {
      submitting.current = false
      setSaving(false)
    }
  }

  return <Card className="profile-card">
    <h2>{t(profile ? 'profile.edit' : 'profile.create')}</h2>
    <p className="profile-muted">{t('profile.requiredHint')}</p>
    {saveError && <ErrorState>{t(`profile.${saveError}`)}</ErrorState>}
    <form noValidate onSubmit={event => void submit(event)}>
      <fieldset disabled={saving || showConfirmation} className="profile-grid">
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
          <Button onClick={() => dirty ? setCancelRequested(true) : onCancel()}>{t('profile.cancel')}</Button>
        </div>
      </fieldset>
    </form>
    {showConfirmation && <section className="notice profile-confirmation" aria-labelledby="profile-confirmation-title">
      <p id="profile-confirmation-title" role="alert">{t('profile.unsaved')}</p>
      <div className="profile-actions">
        <Button ref={keepEditing} onClick={() => {
          setCancelRequested(false)
          if (blocker.state === 'blocked') blocker.reset()
          requestAnimationFrame(() => firstInput.current?.focus())
        }}>{t('profile.keepEditing')}</Button>
        <Button onClick={() => {
          if (blocker.state === 'blocked') blocker.proceed()
          else onCancel()
        }}>{t('profile.discard')}</Button>
      </div>
    </section>}
  </Card>
}

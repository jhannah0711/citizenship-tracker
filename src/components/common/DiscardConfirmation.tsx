import { useTranslation } from 'react-i18next'
import type { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { Button } from './ui'

export function DiscardConfirmation({ guard, onKeep }: {
  guard: ReturnType<typeof useUnsavedChanges>
  onKeep: () => void
}) {
  const { t } = useTranslation()
  if (!guard.showConfirmation) return null
  return <section className="notice profile-confirmation" aria-labelledby="discard-confirmation-title">
    <p id="discard-confirmation-title" role="alert">{t('profile.unsaved')}</p>
    <div className="profile-actions">
      <Button ref={guard.keepEditingButton} onClick={() => {
        guard.keepEditing()
        requestAnimationFrame(onKeep)
      }}>{t('profile.keepEditing')}</Button>
      <Button onClick={guard.discard}>{t('profile.discard')}</Button>
    </div>
  </section>
}

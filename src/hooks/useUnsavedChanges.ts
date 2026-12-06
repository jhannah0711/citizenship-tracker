import { useEffect, useRef, useState } from 'react'
import { useBeforeUnload, useBlocker } from 'react-router-dom'

export function useUnsavedChanges(dirty: boolean, saving: boolean, onCancel: () => void) {
  const [cancelRequested, setCancelRequested] = useState(false)
  const keepEditingButton = useRef<HTMLButtonElement>(null)
  const blocker = useBlocker(dirty || saving)
  const showConfirmation = !saving && (cancelRequested || blocker.state === 'blocked')

  useEffect(() => {
    if (showConfirmation) keepEditingButton.current?.focus()
  }, [showConfirmation])

  useBeforeUnload(event => {
    if (!dirty && !saving) return
    event.preventDefault()
    event.returnValue = true
  })

  return {
    showConfirmation, keepEditingButton,
    cancel: () => dirty ? setCancelRequested(true) : onCancel(),
    keepEditing: () => {
      setCancelRequested(false)
      if (blocker.state === 'blocked') blocker.reset()
    },
    discard: () => {
      if (blocker.state === 'blocked') blocker.proceed()
      else onCancel()
    },
  }
}

import { useRef, useState } from 'react'
import FormField from './FormField'
import PasswordField from './PasswordField'
import {
  PASSWORD_MIN_LENGTH,
  validateField,
  validateSettings,
} from '../utils/validation'
import './SettingsForm.css'

// The values the form starts with and returns to on Reset. In a real app this
// would come from the loaded user profile; kept empty here so the drill starts
// from a clean slate. Passwords are always blank initially.
const INITIAL_VALUES = {
  displayName: '',
  email: '',
  bio: '',
  newPassword: '',
  confirmPassword: '',
}

const PASSWORD_HELPER = `At least ${PASSWORD_MIN_LENGTH} characters, including a letter and a number.`

function SettingsForm() {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  // A field is "touched" once the user has blurred it; we only surface live
  // errors for touched fields so we don't shout at someone mid-typing.
  const [touched, setTouched] = useState({})
  // 'idle' | 'saving' | 'success'
  const [status, setStatus] = useState('idle')

  // A single ref to the <form> lets us move focus to a control by name via the
  // native elements collection — accessed only inside event handlers, never
  // during render.
  const formRef = useRef(null)

  function focusField(name) {
    formRef.current?.elements?.namedItem(name)?.focus()
  }

  function updateField(name, value) {
    // Compute the next values synchronously so dependent validation (e.g.
    // confirm-password vs new-password) sees fresh data.
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)

    // Leaving the success state as soon as the user edits again keeps the
    // "saved" message from lingering over stale input.
    if (status === 'success') setStatus('idle')

    setErrors((prev) => {
      const next = { ...prev }
      // Re-validate a field live only once it's been touched or already errored.
      if (touched[name] || prev[name]) {
        const message = validateField(name, nextValues)
        if (message) next[name] = message
        else delete next[name]
      }
      // Editing the new password can resolve (or break) the confirm match, so
      // keep the confirm error in sync whenever it's already being shown.
      if (name === 'newPassword' && (touched.confirmPassword || prev.confirmPassword)) {
        const confirmMessage = validateField('confirmPassword', nextValues)
        if (confirmMessage) next.confirmPassword = confirmMessage
        else delete next.confirmPassword
      }
      return next
    })
  }

  function handleBlur(name) {
    setTouched((prev) => ({ ...prev, [name]: true }))
    setErrors((prev) => {
      const message = validateField(name, values)
      const next = { ...prev }
      if (message) next[name] = message
      else delete next[name]
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    // Guard against duplicate submissions while a save is in flight.
    if (status === 'saving') return

    const { errors: nextErrors, isValid, firstInvalidField } =
      validateSettings(values)

    if (!isValid) {
      setErrors(nextErrors)
      // Mark all fields touched so every error becomes visible at once.
      setTouched({
        displayName: true,
        email: true,
        bio: true,
        newPassword: true,
        confirmPassword: true,
      })
      // Move focus to the first invalid control for keyboard/AT users.
      focusField(firstInvalidField)
      return
    }

    setErrors({})
    setStatus('saving')

    // Simulate an async save. Kept tiny; the point is the disabled/duplicate
    // guard and the resulting success state, not a real network call.
    window.setTimeout(() => {
      setStatus('success')
    }, 600)
  }

  function handleReset() {
    setValues(INITIAL_VALUES)
    setErrors({})
    setTouched({})
    setStatus('idle')
    // Return focus to the top of the form for a predictable restart.
    focusField('displayName')
  }

  const isSaving = status === 'saving'

  return (
    <form className="settings" noValidate ref={formRef} onSubmit={handleSubmit}>
      <header className="settings__header">
        <h1 className="settings__title">Settings</h1>
        <p className="settings__subtitle">
          Update your profile details and account password.
        </p>
      </header>

      {status === 'success' ? (
        // Polite live region so the success is announced without stealing focus.
        <div className="settings__success" role="status">
          <svg
            className="settings__success-icon"
            viewBox="0 0 20 20"
            width="20"
            height="20"
            aria-hidden="true"
            focusable="false"
          >
            <path
              fill="currentColor"
              d="M10 1.667A8.333 8.333 0 1 0 10 18.333 8.333 8.333 0 0 0 10 1.667Zm4.03 6.42-4.7 4.7a.833.833 0 0 1-1.18 0l-2.18-2.18a.833.833 0 1 1 1.18-1.18l1.59 1.59 4.11-4.11a.833.833 0 1 1 1.18 1.18Z"
            />
          </svg>
          <div>
            <p className="settings__success-title">Settings saved</p>
            <p className="settings__success-text">
              Your changes have been saved successfully.
            </p>
          </div>
        </div>
      ) : null}

      <fieldset className="settings__group">
        <legend className="settings__legend">Profile</legend>

        <FormField
          id="displayName"
          label="Display Name"
          required
          error={errors.displayName}
        >
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              name="displayName"
              className="field__control"
              type="text"
              value={values.displayName}
              onChange={(e) => updateField('displayName', e.target.value)}
              onBlur={() => handleBlur('displayName')}
              autoComplete="name"
              aria-invalid={invalid}
              aria-describedby={describedBy}
              aria-required="true"
            />
          )}
        </FormField>

        <FormField id="email" label="Email" required error={errors.email}>
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              name="email"
              className="field__control"
              type="email"
              value={values.email}
              onChange={(e) => updateField('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              autoComplete="email"
              aria-invalid={invalid}
              aria-describedby={describedBy}
              aria-required="true"
            />
          )}
        </FormField>

        <FormField
          id="bio"
          label="Bio"
          error={errors.bio}
          helper="A short description shown on your public profile."
        >
          {({ id, describedBy, invalid }) => (
            <textarea
              id={id}
              name="bio"
              className="field__control field__control--textarea"
              rows={3}
              value={values.bio}
              onChange={(e) => updateField('bio', e.target.value)}
              onBlur={() => handleBlur('bio')}
              aria-invalid={invalid}
              aria-describedby={describedBy}
            />
          )}
        </FormField>
      </fieldset>

      <fieldset className="settings__group">
        <legend className="settings__legend">Password</legend>

        <PasswordField
          id="newPassword"
          name="newPassword"
          label="New Password"
          required
          value={values.newPassword}
          onChange={(e) => updateField('newPassword', e.target.value)}
          onBlur={() => handleBlur('newPassword')}
          error={errors.newPassword}
          helper={PASSWORD_HELPER}
        />

        <PasswordField
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm Password"
          required
          value={values.confirmPassword}
          onChange={(e) => updateField('confirmPassword', e.target.value)}
          onBlur={() => handleBlur('confirmPassword')}
          error={errors.confirmPassword}
        />
      </fieldset>

      <div className="settings__actions">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={handleReset}
          disabled={isSaving}
        >
          Reset
        </button>
        <button type="submit" className="btn btn--primary" disabled={isSaving}>
          {isSaving ? (
            <>
              <span className="btn__spinner" aria-hidden="true" />
              Saving…
            </>
          ) : (
            'Save Changes'
          )}
        </button>
      </div>
    </form>
  )
}

export default SettingsForm

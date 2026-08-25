import { useMemo, useState } from 'react'
import './SettingsForm.css'

const INITIAL_VALUES = {
  name: '',
  email: '',
  password: '',
  confirm: '',
  bio: '',
}

const NAME_MIN = 2
const NAME_MAX = 32
const PASSWORD_MIN = 8
const BIO_MAX = 160

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const STRENGTH_LABELS = ['Weak', 'Weak', 'Fair', 'Good', 'Strong']

/** Pure validation: returns an object with a message for each invalid field. */
function validate(values) {
  const errors = {}
  const name = values.name.trim()

  if (!name) {
    errors.name = 'Display name is required.'
  } else if (name.length < NAME_MIN) {
    errors.name = `Use at least ${NAME_MIN} characters.`
  } else if (name.length > NAME_MAX) {
    errors.name = `Keep it under ${NAME_MAX} characters.`
  }

  if (!values.email.trim()) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  } else if (values.password.length < PASSWORD_MIN) {
    errors.password = `Use at least ${PASSWORD_MIN} characters.`
  } else if (!/[a-zA-Z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = 'Include at least one letter and one number.'
  }

  if (!values.confirm) {
    errors.confirm = 'Please confirm your password.'
  } else if (values.confirm !== values.password) {
    errors.confirm = 'Passwords do not match.'
  }

  if (values.bio.length > BIO_MAX) {
    errors.bio = `Keep your bio under ${BIO_MAX} characters.`
  }

  return errors
}

/** Rough 0–4 password-strength score used only for the meter. */
function scorePassword(password) {
  if (!password) return 0
  let score = 0
  if (password.length >= PASSWORD_MIN) score++
  if (password.length >= 12) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  return Math.min(score, 4)
}

function EyeIcon({ open }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {open ? (
        <>
          <path
            d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
        </>
      ) : (
        <>
          <path
            d="M3 3l18 18M10.6 10.7a3 3 0 0 0 4.2 4.2M9.9 5.2A9.5 9.5 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.3 6.4A17 17 0 0 0 2 12s3.6 7 10 7a9.4 9.4 0 0 0 3.4-.6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  )
}

export default function SettingsForm() {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [saved, setSaved] = useState(false)
  const [reveal, setReveal] = useState({ password: false, confirm: false })

  const errors = useMemo(() => validate(values), [values])
  const strength = useMemo(() => scorePassword(values.password), [values.password])
  const errorCount = Object.keys(errors).length

  // Show a field's error once it's been touched or the user has tried to submit.
  const showError = (field) => (touched[field] || submitted) && errors[field]

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    if (saved) setSaved(false)
  }

  const handleBlur = (event) => {
    setTouched((prev) => ({ ...prev, [event.target.name]: true }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)

    if (errorCount > 0) {
      // Move focus to the first invalid field for keyboard/screen-reader users.
      const firstInvalid = ['name', 'email', 'password', 'confirm', 'bio'].find(
        (field) => errors[field],
      )
      document.getElementById(firstInvalid)?.focus()
      return
    }

    setSaved(true)
  }

  const handleReset = () => {
    setValues(INITIAL_VALUES)
    setTouched({})
    setSubmitted(false)
    setSaved(false)
    setReveal({ password: false, confirm: false })
  }

  const fieldProps = (field) => ({
    id: field,
    name: field,
    value: values[field],
    onChange: handleChange,
    onBlur: handleBlur,
    'aria-invalid': showError(field) ? true : undefined,
    'aria-describedby': showError(field) ? `${field}-error` : undefined,
    className: showError(field) ? 'invalid' : undefined,
  })

  return (
    <form className="settings" noValidate onSubmit={handleSubmit}>
      <header className="settings__head">
        <h1>Account settings</h1>
        <p>Update your profile details and password.</p>
      </header>

      {saved && (
        <div className="banner banner--success" role="status">
          <CheckIcon />
          <span>Your settings have been saved.</span>
        </div>
      )}

      {submitted && errorCount > 0 && (
        <div className="banner banner--error" role="alert">
          <span>
            Please fix {errorCount} {errorCount === 1 ? 'field' : 'fields'} below.
          </span>
        </div>
      )}

      <fieldset className="settings__section">
        <legend>Profile</legend>

        <div className="field">
          <label htmlFor="name">
            Display name <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            type="text"
            autoComplete="name"
            placeholder="Ada Lovelace"
            maxLength={NAME_MAX + 10}
            {...fieldProps('name')}
          />
          {showError('name') && (
            <p className="msg msg--error" id="name-error" role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="email">
            Email <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...fieldProps('email')}
          />
          {showError('email') && (
            <p className="msg msg--error" id="email-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className="field">
          <div className="field__labelrow">
            <label htmlFor="bio">Bio</label>
            <span
              className={`counter ${values.bio.length > BIO_MAX ? 'counter--over' : ''}`}
            >
              {values.bio.length}/{BIO_MAX}
            </span>
          </div>
          <textarea
            rows={3}
            placeholder="A short line about yourself (optional)."
            {...fieldProps('bio')}
          />
          {showError('bio') && (
            <p className="msg msg--error" id="bio-error" role="alert">
              {errors.bio}
            </p>
          )}
        </div>
      </fieldset>

      <fieldset className="settings__section">
        <legend>Password</legend>

        <div className="field">
          <label htmlFor="password">
            New password <span className="req" aria-hidden="true">*</span>
          </label>
          <div className="input-wrap">
            <input
              type={reveal.password ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              {...fieldProps('password')}
            />
            <button
              type="button"
              className="reveal"
              aria-label={reveal.password ? 'Hide password' : 'Show password'}
              aria-pressed={reveal.password}
              onClick={() =>
                setReveal((prev) => ({ ...prev, password: !prev.password }))
              }
            >
              <EyeIcon open={reveal.password} />
            </button>
          </div>

          {values.password && (
            <div className="strength" aria-hidden="true">
              <div className={`strength__bar strength__bar--${strength}`}>
                <span />
                <span />
                <span />
                <span />
              </div>
              <span className="strength__label">{STRENGTH_LABELS[strength]}</span>
            </div>
          )}

          {showError('password') && (
            <p className="msg msg--error" id="password-error" role="alert">
              {errors.password}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="confirm">
            Confirm password <span className="req" aria-hidden="true">*</span>
          </label>
          <div className="input-wrap">
            <input
              type={reveal.confirm ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              {...fieldProps('confirm')}
            />
            <button
              type="button"
              className="reveal"
              aria-label={reveal.confirm ? 'Hide password' : 'Show password'}
              aria-pressed={reveal.confirm}
              onClick={() =>
                setReveal((prev) => ({ ...prev, confirm: !prev.confirm }))
              }
            >
              <EyeIcon open={reveal.confirm} />
            </button>
          </div>
          {showError('confirm') && (
            <p className="msg msg--error" id="confirm-error" role="alert">
              {errors.confirm}
            </p>
          )}
        </div>
      </fieldset>

      <div className="settings__actions">
        <button type="button" className="btn btn--ghost" onClick={handleReset}>
          Reset
        </button>
        <button type="submit" className="btn btn--primary">
          Save changes
        </button>
      </div>
    </form>
  )
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 6 9 17l-5-5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

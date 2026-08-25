import { useState } from 'react'
import FormField from './FormField'

// A password input with its own independent show/hide toggle. Each rendered
// instance keeps its own `visible` state, so toggling one password field
// never affects another on the same form.

function EyeIcon({ off }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="18"
      height="18"
      aria-hidden="true"
      focusable="false"
    >
      {off ? (
        <>
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            d="M4.2 4.2 15.8 15.8M8.2 8.4a2.5 2.5 0 0 0 3.4 3.4M6.2 6.4C3.9 7.7 2.5 10 2.5 10s2.7 4.6 7.5 4.6c1.2 0 2.3-.3 3.2-.7M9.2 5.5c.3 0 .5-.1.8-.1 4.8 0 7.5 4.6 7.5 4.6s-.5.9-1.5 1.9"
          />
        </>
      ) : (
        <>
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            d="M2.5 10S5.2 5.4 10 5.4 17.5 10 17.5 10 14.8 14.6 10 14.6 2.5 10 2.5 10Z"
          />
          <circle
            cx="10"
            cy="10"
            r="2.25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </>
      )}
    </svg>
  )
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  helper,
  required = false,
  autoComplete = 'new-password',
  name,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField id={id} label={label} error={error} helper={helper} required={required}>
      {({ id: fieldId, describedBy, invalid }) => (
        <div className="password-input">
          <input
            id={fieldId}
            name={name ?? fieldId}
            className="field__control password-input__control"
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            autoComplete={autoComplete}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            aria-required={required}
          />
          <button
            type="button"
            className="password-input__toggle"
            // Accessible name reflects the action; aria-pressed exposes the
            // current shown/hidden state to assistive tech.
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            aria-controls={fieldId}
            onClick={() => setVisible((v) => !v)}
          >
            <EyeIcon off={visible} />
          </button>
        </div>
      )}
    </FormField>
  )
}

export default PasswordField

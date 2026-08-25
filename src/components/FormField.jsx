// Reusable field scaffolding: renders the <label>, optional helper text,
// and the validation error, and wires the accessibility attributes that tie
// them to the control. The control itself is provided by the caller through
// a render prop, so this single component serves text inputs, the textarea,
// and the password fields without duplicating the a11y plumbing.
//
// The render prop receives everything the control needs to be correctly
// associated:
//   id          -> matches the <label htmlFor>
//   describedBy  -> id list for aria-describedby (helper + error), or undefined
//   invalid      -> boolean for aria-invalid
//   required     -> boolean for aria-required

function FormField({
  id,
  label,
  error,
  helper,
  required = false,
  children,
}) {
  const helperId = helper ? `${id}-help` : null
  const errorId = error ? `${id}-error` : null
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined
  const invalid = Boolean(error)

  return (
    <div className={`field${invalid ? ' field--invalid' : ''}`}>
      <label className="field__label" htmlFor={id}>
        <span className="field__label-text">{label}</span>
        {required ? (
          <span className="field__required">
            {/* Visible marker for sighted users… */}
            <span aria-hidden="true">*</span>
            {/* …and an equivalent for assistive tech. */}
            <span className="sr-only">(required)</span>
          </span>
        ) : (
          <span className="field__optional">Optional</span>
        )}
      </label>

      {children({ id, describedBy, invalid, required })}

      {helper ? (
        <p className="field__helper" id={helperId}>
          {helper}
        </p>
      ) : null}

      {error ? (
        // role="alert" announces the message when it appears; the icon means
        // the error state is not communicated by color alone.
        <p className="field__error" id={errorId} role="alert">
          <svg
            className="field__error-icon"
            viewBox="0 0 20 20"
            width="16"
            height="16"
            aria-hidden="true"
            focusable="false"
          >
            <path
              fill="currentColor"
              d="M10 1.667A8.333 8.333 0 1 0 10 18.333 8.333 8.333 0 0 0 10 1.667Zm0 12.5a.833.833 0 1 1 0-1.667.833.833 0 0 1 0 1.667Zm.833-3.75a.833.833 0 0 1-1.666 0V6.25a.833.833 0 0 1 1.666 0Z"
            />
          </svg>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}

export default FormField

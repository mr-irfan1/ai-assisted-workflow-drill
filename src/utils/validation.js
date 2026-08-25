// Pure, dependency-free validation for the Settings form.
// Kept separate from the UI so the rules are the single source of truth
// and can be unit-tested in isolation.

// Minimum password strength the project enforces:
// at least 8 characters, containing at least one letter and one number.
export const PASSWORD_MIN_LENGTH = 8

// Pragmatic email shape check: a non-empty local part, an "@", a domain
// with at least one dot, and no whitespace. Intentionally not RFC-5322
// exhaustive — that belongs to the server. This rejects "hello" and
// accepts "irfan@example.com".
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Order matters: it drives which field receives focus first on a failed
// submit, so it mirrors the visual top-to-bottom order of the form.
export const FIELD_ORDER = [
  'displayName',
  'email',
  'bio',
  'newPassword',
  'confirmPassword',
]

export function validateDisplayName(value) {
  if (!value.trim()) return 'Display name is required.'
  return null
}

export function validateEmail(value) {
  if (!value.trim()) return 'Email is required.'
  if (!EMAIL_RE.test(value.trim())) {
    return 'Enter a valid email address, e.g. name@example.com.'
  }
  return null
}

export function validateNewPassword(value) {
  if (!value) return 'New password is required.'
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  }
  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
    return 'Password must include at least one letter and one number.'
  }
  return null
}

export function validateConfirmPassword(value, newPassword) {
  if (!value) return 'Please confirm your new password.'
  if (value !== newPassword) return 'Passwords do not match.'
  return null
}

// Bio is optional and has no constraints; included for completeness so the
// validator map stays exhaustive over the form's fields.
const VALIDATORS = {
  displayName: (values) => validateDisplayName(values.displayName),
  email: (values) => validateEmail(values.email),
  bio: () => null,
  newPassword: (values) => validateNewPassword(values.newPassword),
  confirmPassword: (values) =>
    validateConfirmPassword(values.confirmPassword, values.newPassword),
}

// Validate a single field by name. Returns an error string or null.
export function validateField(name, values) {
  const validator = VALIDATORS[name]
  return validator ? validator(values) : null
}

// Validate every field. Returns:
//   { errors, isValid, firstInvalidField }
// `errors` only contains keys for fields that actually failed, so callers
// can spread it directly as the error state.
export function validateSettings(values) {
  const errors = {}
  for (const name of FIELD_ORDER) {
    const message = validateField(name, values)
    if (message) errors[name] = message
  }
  const firstInvalidField =
    FIELD_ORDER.find((name) => errors[name]) ?? null
  return { errors, isValid: firstInvalidField === null, firstInvalidField }
}

import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SettingsForm from './SettingsForm'

// Helpers to fetch controls by their accessible name (label), which also
// asserts that labels are correctly associated.
const getDisplayName = () => screen.getByLabelText(/display name/i)
const getEmail = () => screen.getByLabelText(/^email/i)
const getBio = () => screen.getByLabelText(/bio/i)
const getNewPassword = () => screen.getByLabelText(/new password/i)
const getConfirmPassword = () => screen.getByLabelText(/confirm password/i)
const getSave = () => screen.getByRole('button', { name: /save changes/i })
const getReset = () => screen.getByRole('button', { name: /reset/i })

async function fillValidForm(user) {
  await user.type(getDisplayName(), 'Mohammad Irfan')
  await user.type(getEmail(), 'irfan@example.com')
  await user.type(getBio(), 'Learning AI-assisted development')
  await user.type(getNewPassword(), 'Password123')
  await user.type(getConfirmPassword(), 'Password123')
}

describe('SettingsForm — validation', () => {
  it('blocks submission and shows an error for every required field', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await user.click(getSave())

    expect(screen.getByText(/display name is required/i)).toBeInTheDocument()
    expect(screen.getByText(/email is required/i)).toBeInTheDocument()
    expect(screen.getByText(/new password is required/i)).toBeInTheDocument()
    expect(
      screen.getByText(/please confirm your new password/i),
    ).toBeInTheDocument()
    // No success while invalid.
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows an invalid-email message for a malformed address', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await user.type(getEmail(), 'hello')
    await user.click(getSave())

    expect(screen.getByText(/valid email address/i)).toBeInTheDocument()
  })

  it('enforces the password strength rule', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await user.type(getNewPassword(), 'abc')
    await user.click(getSave())

    expect(
      screen.getByText(/password must be at least 8 characters/i),
    ).toBeInTheDocument()
  })

  it('flags mismatched passwords', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await user.type(getNewPassword(), 'Password123')
    await user.type(getConfirmPassword(), 'Different1')
    await user.click(getSave())

    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
  })

  it('matches the example invalid submission end to end', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await user.type(getEmail(), 'hello')
    await user.type(getNewPassword(), 'abc')
    await user.type(getConfirmPassword(), 'xyz')
    await user.click(getSave())

    expect(screen.getByText(/display name is required/i)).toBeInTheDocument()
    expect(screen.getByText(/valid email address/i)).toBeInTheDocument()
    expect(
      screen.getByText(/password must be at least 8 characters/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
    // Focus moved to the first invalid field.
    expect(getDisplayName()).toHaveFocus()
  })

  it('associates each error with its field via aria-describedby', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await user.click(getSave())

    const email = getEmail()
    expect(email).toHaveAttribute('aria-invalid', 'true')
    const describedBy = email.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    const errorNode = document.getElementById(describedBy.split(' ').at(-1))
    expect(errorNode).toHaveTextContent(/email is required/i)
  })
})

describe('SettingsForm — focus management', () => {
  it('focuses email when display name is valid but email is not', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await user.type(getDisplayName(), 'Mohammad Irfan')
    await user.click(getSave())

    expect(getEmail()).toHaveFocus()
  })
})

describe('SettingsForm — successful submission', () => {
  it('shows a success state and preserves entered values', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await fillValidForm(user)
    await user.click(getSave())

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent(/settings saved/i)
    // Values are preserved after submit.
    expect(getDisplayName()).toHaveValue('Mohammad Irfan')
    expect(getEmail()).toHaveValue('irfan@example.com')
  })

  it('preserves values when validation fails', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await user.type(getDisplayName(), 'Mohammad Irfan')
    await user.type(getEmail(), 'not-an-email')
    await user.click(getSave())

    // Still there after the failed submit.
    expect(getDisplayName()).toHaveValue('Mohammad Irfan')
    expect(getEmail()).toHaveValue('not-an-email')
  })

  it('prevents duplicate submissions while saving', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await fillValidForm(user)
    const save = getSave()
    await user.click(save)

    // Button is immediately disabled and relabelled while saving.
    expect(save).toBeDisabled()
    expect(save).toHaveTextContent(/saving/i)

    // A second click cannot re-trigger a save.
    await user.click(save)

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent(/settings saved/i)
  })
})

describe('SettingsForm — reset', () => {
  it('restores initial values and clears errors and success', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    // Trigger an error first.
    await user.click(getSave())
    expect(screen.getByText(/display name is required/i)).toBeInTheDocument()

    // Now change several fields.
    await fillValidForm(user)
    expect(getDisplayName()).toHaveValue('Mohammad Irfan')

    await user.click(getReset())

    // Values cleared back to initial.
    expect(getDisplayName()).toHaveValue('')
    expect(getEmail()).toHaveValue('')
    expect(getBio()).toHaveValue('')
    expect(getNewPassword()).toHaveValue('')
    expect(getConfirmPassword()).toHaveValue('')
    // Errors cleared.
    expect(
      screen.queryByText(/display name is required/i),
    ).not.toBeInTheDocument()
  })

  it('clears the success banner after reset', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    await fillValidForm(user)
    await user.click(getSave())
    await screen.findByRole('status')

    await user.click(getReset())
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

describe('SettingsForm — password visibility', () => {
  it('toggles each password field independently', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    const newPw = getNewPassword()
    const confirmPw = getConfirmPassword()
    expect(newPw).toHaveAttribute('type', 'password')
    expect(confirmPw).toHaveAttribute('type', 'password')

    // Each password field has its own toggle button.
    const newToggle = within(newPw.closest('.password-input')).getByRole(
      'button',
      { name: /show password/i },
    )
    const confirmToggle = within(
      confirmPw.closest('.password-input'),
    ).getByRole('button', { name: /show password/i })

    // Reveal only the new-password field.
    await user.click(newToggle)
    expect(newPw).toHaveAttribute('type', 'text')
    expect(confirmPw).toHaveAttribute('type', 'password')
    expect(newToggle).toHaveAttribute('aria-pressed', 'true')
    expect(newToggle).toHaveAccessibleName(/hide password/i)
    // Confirm field is unaffected.
    expect(confirmToggle).toHaveAttribute('aria-pressed', 'false')

    // Hide it again.
    await user.click(newToggle)
    expect(newPw).toHaveAttribute('type', 'password')
    expect(newToggle).toHaveAttribute('aria-pressed', 'false')
  })

  it('exposes the toggle via keyboard with aria-controls', async () => {
    const user = userEvent.setup()
    render(<SettingsForm />)

    const newPw = getNewPassword()
    const newToggle = within(newPw.closest('.password-input')).getByRole(
      'button',
      { name: /show password/i },
    )
    expect(newToggle).toHaveAttribute('aria-controls', newPw.id)

    // Operable with the keyboard.
    newToggle.focus()
    expect(newToggle).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(newPw).toHaveAttribute('type', 'text')
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'

import { ContactForm } from '~/components/organisms/contact-form'

import { site } from '~/config/site'

import en from '../../../messages/en.json'

const messages = en.contact

function renderForm() {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <ContactForm />
    </NextIntlClientProvider>
  )
}

/** Fills every field with something valid. */
async function fillIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(messages.name), 'Ada Lovelace')
  await user.type(screen.getByLabelText(messages.email), 'ada@example.com')
  await user.type(screen.getByLabelText(messages.subject), 'A note about the engine')
  await user.type(screen.getByLabelText(messages.message), 'First line.\nSecond line.')
}

describe('ContactForm', () => {
  it('labels every control, so each is reachable by its name', () => {
    renderForm()

    expect(screen.getByLabelText(messages.name)).toHaveAttribute('type', 'text')
    expect(screen.getByLabelText(messages.email)).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText(messages.subject)).toHaveAttribute('type', 'text')
    expect(screen.getByLabelText(messages.message).tagName).toBe('TEXTAREA')
  })

  it('describes the message box with its hint', () => {
    renderForm()

    expect(screen.getByLabelText(messages.message)).toHaveAccessibleDescription(messages.hint)
  })

  it("turns off native validation, so the errors are the page's own", () => {
    const { container } = renderForm()

    expect(container.querySelector('form')).toHaveAttribute('novalidate')
  })

  it('refuses an empty submission and says why in the page language', async () => {
    const user = userEvent.setup()
    renderForm()

    await user.click(screen.getByRole('button', { name: messages.compose }))

    // One per required field, and the wording is ours rather than the browser's.
    expect(await screen.findAllByText(messages.errors.required)).toHaveLength(4)
    expect(screen.queryByText(messages.reviewTitle)).not.toBeInTheDocument()
  })

  it('moves focus to the first field that failed', async () => {
    const user = userEvent.setup()
    renderForm()

    await user.click(screen.getByRole('button', { name: messages.compose }))

    expect(screen.getByLabelText(messages.name)).toHaveFocus()
  })

  it('rejects an address that is not one, and names that failure specifically', async () => {
    const user = userEvent.setup()
    renderForm()

    await fillIn(user)
    await user.clear(screen.getByLabelText(messages.email))
    await user.type(screen.getByLabelText(messages.email), 'ada@@example')
    await user.click(screen.getByRole('button', { name: messages.compose }))

    expect(await screen.findByText(messages.errors.email)).toBeInTheDocument()
    expect(screen.queryByText(messages.errors.required)).not.toBeInTheDocument()
  })

  it('clears an error once the field is corrected', async () => {
    const user = userEvent.setup()
    renderForm()

    await user.click(screen.getByRole('button', { name: messages.compose }))
    await screen.findAllByText(messages.errors.required)

    await user.type(screen.getByLabelText(messages.name), 'Ada Lovelace')

    expect(await screen.findAllByText(messages.errors.required)).toHaveLength(3)
  })

  it('composes the message and hands it over without sending it', async () => {
    const user = userEvent.setup()
    renderForm()

    await fillIn(user)
    await user.click(screen.getByRole('button', { name: messages.compose }))

    expect(await screen.findByText(messages.reviewTitle)).toBeInTheDocument()
    expect(screen.getByText(site.email)).toBeInTheDocument()
    expect(screen.getByText('A note about the engine')).toBeInTheDocument()

    // The signature the recipient reads, built from the same two fields.
    expect(screen.getByText(/Ada Lovelace · ada@example\.com/)).toBeInTheDocument()

    const handoff = screen.getByRole('link', { name: messages.openMail })
    expect(handoff).toHaveAttribute('href', expect.stringContaining(`mailto:${site.email}`))
    expect(handoff).toHaveAttribute('href', expect.stringContaining('subject=A%20note%20about%20the%20engine'))
  })

  it('gives the text back unchanged when the visitor returns to edit it', async () => {
    const user = userEvent.setup()
    renderForm()

    await fillIn(user)
    await user.click(screen.getByRole('button', { name: messages.compose }))
    await user.click(await screen.findByRole('button', { name: messages.edit }))

    expect(await screen.findByLabelText(messages.name)).toHaveValue('Ada Lovelace')
    expect(screen.getByLabelText(messages.email)).toHaveValue('ada@example.com')
    expect(screen.getByLabelText(messages.subject)).toHaveValue('A note about the engine')
    expect(screen.getByLabelText(messages.message)).toHaveValue('First line.\nSecond line.')
  })
})

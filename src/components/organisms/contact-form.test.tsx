import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'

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

/**
 * The agent path.
 *
 * These assert the property the whole WebMCP design rests on: an agent reaches
 * the review screen through the form, not around it. The tests above describe
 * what a person gets; these check an agent gets the same thing, is stopped by
 * the same validation, and cannot send.
 */
describe('ContactForm via WebMCP', () => {
  let registered: WebMCP.ModelContextTool[]

  beforeEach(() => {
    registered = []
    Object.defineProperty(document, 'modelContext', {
      configurable: true,
      value: {
        registerTool: (tool: WebMCP.ModelContextTool) => {
          registered.push(tool)
          return Promise.resolve()
        }
      },
      writable: true
    })
  })

  afterEach(() => {
    Reflect.deleteProperty(document, 'modelContext')
  })

  /** Waits for the effect's dynamic import of the adapter to land. */
  async function contactTool() {
    renderForm()
    await waitFor(() => expect(registered.length).toBeGreaterThan(0))
    const tool = registered.find((candidate) => candidate.name === 'prepare_contact_message')
    expect(tool).toBeDefined()
    return tool!
  }

  const call = (tool: WebMCP.ModelContextTool, input: Record<string, unknown>) =>
    Promise.resolve(tool.execute(input, { signal: new AbortController().signal })).then(String)

  const VALID = {
    email: 'ada@example.com',
    message: 'First line.\nSecond line.',
    name: 'Ada Lovelace',
    subject: 'A note about the engine'
  }

  it('registers nothing in a browser without WebMCP', () => {
    Reflect.deleteProperty(document, 'modelContext')
    expect(() => renderForm()).not.toThrow()
    expect(registered).toHaveLength(0)
  })

  it('marks the one tool that changes the page as consequential', async () => {
    const tool = await contactTool()

    expect(tool.annotations?.consequentialHint).toBe(true)
    expect(tool.annotations?.readOnlyHint).toBe(false)
    // The description has to say it does not send; an agent will report on it.
    expect(tool.description).toMatch(/not send/i)
  })

  it('requires every field the form requires', async () => {
    const tool = await contactTool()
    const schema = tool.inputSchema as { required: string[] }

    expect(schema.required.toSorted()).toEqual(['email', 'message', 'name', 'subject'])
  })

  it('fills the visible form and reaches the same review screen', async () => {
    const tool = await contactTool()

    const result = await call(tool, VALID)

    expect(await screen.findByText(messages.reviewTitle)).toBeInTheDocument()
    expect(screen.getByText('A note about the engine')).toBeInTheDocument()
    expect(screen.getByText(/Ada Lovelace · ada@example\.com/)).toBeInTheDocument()
    // The handoff is still a mailto the human has to click.
    expect(screen.getByRole('link', { name: messages.openMail })).toHaveAttribute(
      'href',
      expect.stringContaining(`mailto:${site.email}`)
    )
    expect(result).toMatch(/nothing has been sent/i)
  })

  it('is stopped by the same validation a person is', async () => {
    const tool = await contactTool()

    const result = await call(tool, { ...VALID, email: 'ada@@example' })

    expect(result).toMatch(/rejected/i)
    expect(result).toContain('email')
    // The form stayed put, and the failure is on screen rather than only in the answer.
    expect(screen.queryByText(messages.reviewTitle)).not.toBeInTheDocument()
    expect(await screen.findByText(messages.errors.email)).toBeInTheDocument()
  })

  it.each([
    ['a missing field', { ...VALID, message: undefined }],
    ['an empty field', { ...VALID, name: '   ' }],
    ['a value of the wrong type', { ...VALID, subject: { evil: true } }],
    ['no input at all', {}]
  ])('refuses %s without touching the form', async (_case, input) => {
    const tool = await contactTool()

    const result = await call(tool, input as Record<string, unknown>)

    expect(result).toMatch(/missing required fields/i)
    expect(screen.queryByText(messages.reviewTitle)).not.toBeInTheDocument()
    expect(screen.getByLabelText(messages.name)).toHaveValue('')
  })

  it('withdraws the tool when the form leaves the page', async () => {
    const aborted: AbortSignal[] = []
    Object.defineProperty(document, 'modelContext', {
      configurable: true,
      value: {
        registerTool: (tool: WebMCP.ModelContextTool, options?: WebMCP.ModelContextRegisterToolOptions) => {
          registered.push(tool)
          if (options?.signal) {
            aborted.push(options.signal)
          }
          return Promise.resolve()
        }
      },
      writable: true
    })

    const { unmount } = renderForm()
    await waitFor(() => expect(aborted.length).toBeGreaterThan(0))
    unmount()

    expect(aborted.every((signal) => signal.aborted)).toBe(true)
  })
})

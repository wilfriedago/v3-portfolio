'use client'

import { type RefObject, useEffect } from 'react'

import { supportsWebMcp } from '~/lib/webmcp/adapter'

/**
 * The one tool on this site that changes anything.
 *
 * It fills the contact form in and stops. It does not send: nothing on this
 * site can, because the form has no backend — it composes a message and hands
 * it to the visitor's own mail client, and a person presses send. So the tool
 * is named and described for what it actually does, and an agent that calls it
 * is told plainly that a human still has to finish. A tool called
 * `submit_contact_form` would be the more expected name and a false one, and an
 * agent reporting "I've sent your message" when nothing was sent is a worse
 * outcome than an agent that has to read one more sentence.
 *
 * Even so it is annotated `consequentialHint: true`. It types into a form the
 * visitor can see, in their name, immediately before the only step that is
 * irreversible — so a calling agent should be confirming with its user first,
 * and that hint is how it knows to.
 *
 * ## Why it drives the DOM rather than calling a function
 *
 * The values are written into the real inputs and the real form is submitted,
 * which routes the tool through every check a person goes through: Base UI
 * validates each field on submit, refuses to advance while any is invalid, and
 * focuses the first one that failed. There is no second validation path to keep
 * in step with the first, and no way for the tool to reach the review screen
 * with values the form itself would have rejected.
 *
 * It is also visible. The visitor watches the fields fill and lands on the same
 * review screen with the same "Open mail" button — an agent cannot quietly
 * compose something in their name while the page shows an empty form.
 */

/** The form controls, by the `name` each `Field` is given. */
const FIELDS = ['name', 'email', 'subject', 'message'] as const

type FieldName = (typeof FIELDS)[number]

/**
 * Sets a control's value the way a keystroke would.
 *
 * Assigning `.value` directly is invisible to React — its own value tracker
 * sees no change and suppresses the event — and Base UI reads each field from
 * the state it keeps, not from the DOM, so a form filled that way submits
 * empty. Going through the prototype's setter and dispatching a bubbling
 * `input` is what React's synthetic event system is listening for.
 */
function setControlValue(control: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const prototype = control instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(control, value)
  control.dispatchEvent(new Event('input', { bubbles: true }))
}

function controlNamed(form: HTMLFormElement, name: FieldName): HTMLInputElement | HTMLTextAreaElement | undefined {
  const control = form.elements.namedItem(name)
  return control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement ? control : undefined
}

/**
 * Reads one field out of a tool's input.
 *
 * The input schema tells a well-behaved agent what to send; it does not
 * guarantee what arrives. Everything is coerced to a trimmed string at the
 * boundary, so a number, a null or a nested object becomes a value the form can
 * reject rather than something that reaches the DOM as `[object Object]`.
 */
function asText(value: unknown): string {
  if (typeof value === 'string') {
    return value.trim()
  }
  return typeof value === 'number' || typeof value === 'boolean' ? String(value) : ''
}

/** Which fields the form itself rejected, so the agent is told what to fix. */
function invalidFields(form: HTMLFormElement): string[] {
  return FIELDS.filter((name) => {
    const control = controlNamed(form, name)
    return control !== undefined && !control.checkValidity()
  })
}

/**
 * Registers `prepare_contact_message` while the form is on screen.
 *
 * Scoped to the component's lifetime rather than the document's: the tool
 * writes into a specific form, and a tool that outlives it would be answering
 * for a form that is no longer there.
 */
export function useContactFormTool(formRef: RefObject<HTMLFormElement | null>): void {
  useEffect(() => {
    if (!supportsWebMcp()) {
      return
    }

    let disposed = false
    let unregister: (() => void) | undefined

    void (async () => {
      try {
        const { registerTools } = await import('~/lib/webmcp/adapter')
        if (disposed) {
          return
        }

        unregister = registerTools([
          {
            name: 'prepare_contact_message',
            title: 'Prepare a message in the contact form',
            description:
              'Fill in the contact form on this page and advance it to the review step. This does NOT send anything: the site has no mail backend. The person using the browser reviews the message and presses "Open mail" to send it from their own mail client. Ask the user before calling this — it types into the page in their name.',
            inputSchema: {
              type: 'object',
              properties: {
                name: { type: 'string', description: "The sender's name, as they want it to appear." },
                email: { type: 'string', description: "The sender's email address, so a reply can reach them." },
                subject: { type: 'string', description: 'A short subject line for the message.' },
                message: { type: 'string', description: 'The body of the message.' }
              },
              required: ['name', 'email', 'subject', 'message']
            },
            annotations: { consequentialHint: true, readOnlyHint: false },
            execute: (input) => {
              const form = formRef.current
              if (!form) {
                return 'The contact form is not on screen. Open /contact and try again.'
              }

              const values = Object.fromEntries(
                FIELDS.map((field) => [field, asText((input as Record<string, unknown>)[field])])
              ) as Record<FieldName, string>

              const missing = FIELDS.filter((field) => values[field] === '')
              if (missing.length > 0) {
                return `Missing required fields: ${missing.join(', ')}. Nothing was typed into the form.`
              }

              for (const field of FIELDS) {
                const control = controlNamed(form, field)
                if (control) {
                  setControlValue(control, values[field])
                }
              }

              /*
               * The same call the submit button makes. Base UI validates every
               * field, and stops here — focusing the first bad one — if any
               * fails, so the branch below reports what the form rejected
               * rather than claiming a review screen that never appeared.
               */
              form.requestSubmit()

              const rejected = invalidFields(form)
              if (rejected.length > 0) {
                return `The form rejected these fields: ${rejected.join(', ')}. They are shown as errors on the page. Nothing was composed.`
              }

              return 'The form is filled in and showing the review screen with the composed message. Nothing has been sent. Tell the user to check it and press "Open mail" to send it from their own mail client, or "Edit" to change it.'
            }
          }
        ])
      } catch {
        /* An experimental API that failed to load is not a page error. */
      }
    })()

    return () => {
      disposed = true
      unregister?.()
    }
  }, [formRef])
}

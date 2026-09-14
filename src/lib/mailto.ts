/**
 * Composing a `mailto:` URL from a filled-in form.
 *
 * Kept out of the component because this is where the sharp edges are: the
 * encoding a mail client will accept, and the length past which it stops being
 * a good idea. None of it needs React to be tested.
 */

export interface MailDraft {
  name: string
  email: string
  subject: string
  message: string
}

/**
 * How long a `mailto:` may get before we stop recommending it. Windows caps the
 * whole command line near 2 KB and several webmail handlers truncate silently
 * well before that, so past this the clipboard is the honest route.
 */
export const MAILTO_LIMIT = 1800

/** The message as the recipient will read it: the note, then who wrote it. */
export function composeMailBody(draft: MailDraft): string {
  return `${draft.message.trim()}\n\n—\n${draft.name.trim()} · ${draft.email.trim()}`
}

/** Subject and body as the visitor would read them, for the clipboard. */
export function composeMailText(draft: MailDraft): string {
  return `${draft.subject.trim()}\n\n${composeMailBody(draft)}`
}

export function composeMailtoHref(to: string, draft: MailDraft): string {
  const query = new URLSearchParams([
    ['subject', draft.subject.trim()],
    ['body', composeMailBody(draft)]
  ])
  /*
   * `URLSearchParams` serialises spaces as `+`, which is correct for a form
   * submission and wrong here: a mail client reads the query as a URI
   * component and shows the plus literally. Every `+` the visitor typed is
   * already `%2B` by this point, so the only ones left are separators.
   */
  return `mailto:${to}?${query.toString().replaceAll('+', '%20')}`
}

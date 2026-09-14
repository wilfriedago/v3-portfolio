import { describe, expect, it } from 'vitest'

import { composeMailBody, composeMailText, composeMailtoHref, type MailDraft } from '~/lib/mailto'

const draft: MailDraft = {
  email: '  ada@example.com ',
  message: '  First line.\n\nSecond line.  ',
  name: ' Ada Lovelace ',
  subject: ' A note about the notes '
}

describe('composeMailBody', () => {
  it('keeps the message intact and signs it', () => {
    expect(composeMailBody(draft)).toBe('First line.\n\nSecond line.\n\n—\nAda Lovelace · ada@example.com')
  })

  it('trims the surrounding whitespace of every field', () => {
    expect(composeMailBody(draft)).not.toMatch(/^\s|\s$/)
  })
})

describe('composeMailText', () => {
  it('leads with the subject, for a clipboard with no headers', () => {
    expect(composeMailText(draft).startsWith('A note about the notes\n\n')).toBe(true)
  })
})

describe('composeMailtoHref', () => {
  const href = composeMailtoHref('hi@example.com', draft)

  it('addresses the recipient', () => {
    expect(href.startsWith('mailto:hi@example.com?')).toBe(true)
  })

  it('round-trips the subject and body through the query', () => {
    const query = new URLSearchParams(href.slice(href.indexOf('?') + 1))
    expect(query.get('subject')).toBe('A note about the notes')
    expect(query.get('body')).toBe(composeMailBody(draft))
  })

  it('encodes spaces as %20, since a mail client shows a + literally', () => {
    expect(href).not.toContain('+')
    expect(href).toContain('%20')
  })

  it('encodes a plus the visitor typed rather than losing it to a space', () => {
    const withPlus = composeMailtoHref('hi@example.com', { ...draft, message: 'Call +229 01 62 00 09 75' })
    const query = new URLSearchParams(withPlus.slice(withPlus.indexOf('?') + 1))
    expect(query.get('body')).toContain('+229 01 62 00 09 75')
  })

  it('stays under the limit for a message of ordinary length', () => {
    expect(href.length).toBeLessThan(1800)
  })
})

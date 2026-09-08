'use client'

import { type FormEvent, useEffect, useId, useRef, useState } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowLeftIcon, CopyIcon, MailIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '~/components/atoms/button'

import { site } from '~/config/site'
import { composeMailBody, composeMailText, composeMailtoHref, MAILTO_LIMIT, type MailDraft } from '~/lib/mailto'
import { icon } from '~/styles/icon'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, letterSpacing, lineHeight, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x3,
    marginTop: space.x6
  },
  body: {
    backgroundColor: color.bgSubtle,
    borderColor: color.border,
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: color.fg,
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.relaxed,
    margin: 0,
    marginTop: space.x5,
    overflowX: 'auto',
    padding: space.x4,
    // The composed message keeps the author's line breaks and wraps the rest.
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word'
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x2,
    minWidth: 0
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x5
  },
  hint: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    marginTop: `calc(-1 * ${space.x3})`
  },
  input: {
    backgroundColor: color.bgSubtle,
    borderColor: { ':focus': color.borderAccent, default: color.border },
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: color.fg,
    fontSize: fontSize.base,
    paddingBlock: space.x3,
    paddingInline: space.x4,
    transitionDuration: motion.fast,
    transitionProperty: 'border-color',
    transitionTimingFunction: motion.ease,
    width: '100%'
  },
  label: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase'
  },
  link: {
    color: { ':hover': color.accentHover, default: color.accent },
    textDecorationLine: 'underline',
    textUnderlineOffset: '2px'
  },
  meta: {
    display: 'grid',
    columnGap: space.x4,
    gridTemplateColumns: 'max-content 1fr',
    margin: 0,
    marginTop: space.x5,
    rowGap: space.x2
  },
  metaValue: {
    color: color.fg,
    fontSize: fontSize.sm,
    margin: 0,
    minWidth: 0,
    overflowWrap: 'anywhere'
  },
  review: {
    backgroundColor: color.surface,
    borderColor: color.border,
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    outline: 'none',
    padding: { default: space.x8, [media.sm]: space.x5 }
  },
  reviewIntro: {
    color: color.fgMuted,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.relaxed,
    maxWidth: '58ch'
  },
  reviewTitle: {
    fontFamily: font.display,
    fontSize: fontSize.xl,
    letterSpacing: letterSpacing.tight,
    marginBottom: space.x2
  },
  row: {
    display: 'grid',
    gap: space.x5,
    gridTemplateColumns: { default: '1fr 1fr', [media.sm]: '1fr' }
  },
  status: {
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginTop: space.x3,
    minHeight: '1lh'
  },
  textarea: {
    minHeight: '12lh',
    resize: 'vertical'
  },
  trailing: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginTop: space.x2
  },
  warning: {
    color: color.warning,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginTop: space.x4
  }
})

const EMPTY: MailDraft = { email: '', message: '', name: '', subject: '' }

/**
 * Writes an email without sending one.
 *
 * Nothing here talks to a server: no endpoint, no third-party form service, no
 * address harvested into someone else's database. The form composes a message,
 * shows it in full, and only then hands it to the visitor's own mail client —
 * which is also what makes the reply-to real, since the mail leaves from their
 * account rather than from a relay pretending to be them.
 *
 * The review step exists because a bare `mailto:` link is a trapdoor: the mail
 * app takes over the moment it is clicked, with whatever it decided to put in
 * the fields. Here the visitor reads the exact text first, and the handoff is a
 * deliberate second click. The clipboard is offered alongside it, both for long
 * messages and for anyone with no mail client wired up at all.
 */
export function ContactForm() {
  const t = useTranslations('contact')
  const fieldId = useId()
  const [draft, setDraft] = useState<MailDraft>(EMPTY)
  const [review, setReview] = useState<MailDraft | null>(null)
  const [copied, setCopied] = useState(false)
  const reviewRef = useRef<HTMLDivElement>(null)

  // Move the reading position to the composed message, which is now the thing
  // to act on. Without this a keyboard visitor is left where the submit button
  // used to be, several elements above content that appeared out of nowhere.
  useEffect(() => {
    if (review) {
      reviewRef.current?.focus()
    }
  }, [review])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Native validation has already run; nothing leaves the page either way.
    event.preventDefault()
    setCopied(false)
    setReview(draft)
  }

  async function handleCopy(current: MailDraft) {
    try {
      await navigator.clipboard.writeText(composeMailText(current))
      setCopied(true)
    } catch {
      // Clipboard permission denied. The message is on screen in full, so it
      // can still be selected by hand — claiming a copy that did not happen
      // would be worse than staying quiet.
      setCopied(false)
    }
  }

  if (review) {
    const href = composeMailtoHref(site.email, review)

    return (
      <div ref={reviewRef} tabIndex={-1} aria-labelledby={`${fieldId}-review`} {...stylex.props(styles.review)}>
        <h2 id={`${fieldId}-review`} {...stylex.props(styles.reviewTitle)}>
          {t('reviewTitle')}
        </h2>
        <p {...stylex.props(styles.reviewIntro)}>{t('reviewIntro')}</p>

        <dl {...stylex.props(styles.meta)}>
          <dt {...stylex.props(styles.label)}>{t('to')}</dt>
          <dd {...stylex.props(styles.metaValue)}>{site.email}</dd>
          <dt {...stylex.props(styles.label)}>{t('subject')}</dt>
          <dd {...stylex.props(styles.metaValue)}>{review.subject}</dd>
        </dl>

        <pre {...stylex.props(styles.body)}>{composeMailBody(review)}</pre>

        {href.length > MAILTO_LIMIT && <p {...stylex.props(styles.warning)}>{t('tooLong')}</p>}

        <div {...stylex.props(styles.actions)}>
          <Button href={href} variant="primary">
            <MailIcon aria-hidden="true" {...stylex.props(icon.inline)} />
            {t('openMail')}
          </Button>
          <Button type="button" variant="secondary" onClick={() => void handleCopy(review)}>
            <CopyIcon aria-hidden="true" {...stylex.props(icon.inline)} />
            {t('copy')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setCopied(false)
              setReview(null)
            }}
          >
            <ArrowLeftIcon aria-hidden="true" {...stylex.props(icon.inline)} />
            {t('edit')}
          </Button>
        </div>

        {/* Announces the copy, which is otherwise a silent state change. */}
        <p role="status" aria-live="polite" {...stylex.props(styles.status)}>
          {copied ? t('copied') : ''}
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} {...stylex.props(styles.form)}>
      <div {...stylex.props(styles.row)}>
        <div {...stylex.props(styles.field)}>
          <label htmlFor={`${fieldId}-name`} {...stylex.props(styles.label)}>
            {t('name')}
          </label>
          <input
            id={`${fieldId}-name`}
            type="text"
            required
            autoComplete="name"
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            {...stylex.props(styles.input)}
          />
        </div>

        <div {...stylex.props(styles.field)}>
          <label htmlFor={`${fieldId}-email`} {...stylex.props(styles.label)}>
            {t('email')}
          </label>
          <input
            id={`${fieldId}-email`}
            type="email"
            required
            autoComplete="email"
            value={draft.email}
            onChange={(event) => setDraft({ ...draft, email: event.target.value })}
            {...stylex.props(styles.input)}
          />
        </div>
      </div>

      <div {...stylex.props(styles.field)}>
        <label htmlFor={`${fieldId}-subject`} {...stylex.props(styles.label)}>
          {t('subject')}
        </label>
        <input
          id={`${fieldId}-subject`}
          type="text"
          required
          value={draft.subject}
          onChange={(event) => setDraft({ ...draft, subject: event.target.value })}
          {...stylex.props(styles.input)}
        />
      </div>

      <div {...stylex.props(styles.field)}>
        <label htmlFor={`${fieldId}-message`} {...stylex.props(styles.label)}>
          {t('message')}
        </label>
        <textarea
          id={`${fieldId}-message`}
          required
          rows={8}
          aria-describedby={`${fieldId}-hint`}
          value={draft.message}
          onChange={(event) => setDraft({ ...draft, message: event.target.value })}
          {...stylex.props(styles.input, styles.textarea)}
        />
      </div>
      <p id={`${fieldId}-hint`} {...stylex.props(styles.hint)}>
        {t('hint')}
      </p>

      <div>
        <Button type="submit" variant="primary">
          {t('compose')}
        </Button>
        <p {...stylex.props(styles.trailing)}>
          {t('directBefore')}{' '}
          <a href={`mailto:${site.email}`} {...stylex.props(styles.link)}>
            {site.email}
          </a>
        </p>
      </div>
    </form>
  )
}

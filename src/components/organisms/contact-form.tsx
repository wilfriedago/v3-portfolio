'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { Form } from '@base-ui/react/form'
import * as stylex from '@stylexjs/stylex'
import { ArrowLeftIcon, CopyIcon, MailIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '~/components/atoms/button'
import { Input } from '~/components/atoms/input'
import { Textarea } from '~/components/atoms/textarea'
import { Field } from '~/components/molecules/field'

import { site } from '~/config/site'
import { composeMailBody, composeMailText, composeMailtoHref, MAILTO_LIMIT, type MailDraft } from '~/lib/mailto'
import { useContactFormTool } from '~/lib/webmcp/contact-tool'
import { icon } from '~/styles/icon'
import { text } from '~/styles/typography'

import styles from './contact-form.styles'

const EMPTY: MailDraft = { email: '', message: '', name: '', subject: '' }

function toDraft(values: Record<string, unknown>): MailDraft {
  return {
    email: String(values.email ?? ''),
    message: String(values.message ?? ''),
    name: String(values.name ?? ''),
    subject: String(values.subject ?? '')
  }
}

export function ContactForm() {
  const t = useTranslations('contact')
  const reviewId = useId()
  const [draft, setDraft] = useState<MailDraft>(EMPTY)
  const [reviewing, setReviewing] = useState(false)
  const [copied, setCopied] = useState(false)
  const reviewRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  /*
   * Offers an agent the same form, through the same validation. Registers only
   * where WebMCP exists and only while this component is mounted; in every
   * other browser it is one property lookup and nothing else.
   */
  useContactFormTool(formRef)

  useEffect(() => {
    if (reviewing) {
      reviewRef.current?.focus()
    }
  }, [reviewing])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(composeMailText(draft))
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  if (reviewing) {
    const href = composeMailtoHref(site.email, draft)

    return (
      <div ref={reviewRef} tabIndex={-1} aria-labelledby={reviewId} {...stylex.props(styles.review)}>
        <h2 id={reviewId} {...stylex.props(text.heading2, styles.reviewTitle)}>
          {t('reviewTitle')}
        </h2>

        <p {...stylex.props(styles.reviewIntro)}>{t('reviewIntro')}</p>

        <dl {...stylex.props(styles.meta)}>
          <dt {...stylex.props(text.label, styles.metaLabel)}>{t('to')}</dt>
          <dd {...stylex.props(styles.metaValue)}>{site.email}</dd>
          <dt {...stylex.props(text.label, styles.metaLabel)}>{t('subject')}</dt>
          <dd {...stylex.props(styles.metaValue)}>{draft.subject}</dd>
        </dl>

        <pre {...stylex.props(styles.body)}>{composeMailBody(draft)}</pre>

        {href.length > MAILTO_LIMIT && <p {...stylex.props(styles.warning)}>{t('tooLong')}</p>}

        <div {...stylex.props(styles.actions)}>
          <Button href={href} variant="primary">
            <MailIcon aria-hidden="true" {...stylex.props(icon.inline)} />
            {t('openMail')}
          </Button>
          <Button type="button" variant="secondary" onClick={() => void handleCopy()}>
            <CopyIcon aria-hidden="true" {...stylex.props(icon.inline)} />
            {t('copy')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setCopied(false)
              setReviewing(false)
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

  const errors = { typeMismatch: t('errors.email'), valueMissing: t('errors.required') }

  const handleSubmit = (formValues: Record<string, any>, _eventDetails: Form.SubmitEventDetails) => {
    setCopied(false)
    setDraft(toDraft(formValues))
    setReviewing(true)
  }

  return (
    <Form ref={formRef} onFormSubmit={handleSubmit} {...stylex.props(styles.form)}>
      <div {...stylex.props(styles.row)}>
        <Field name="name" label={t('name')} errors={errors}>
          <Input type="text" autoComplete="name" required defaultValue={draft.name} />
        </Field>

        <Field name="email" label={t('email')} errors={errors}>
          <Input type="email" autoComplete="email" required defaultValue={draft.email} />
        </Field>
      </div>

      <Field name="subject" label={t('subject')} errors={errors}>
        <Input type="text" required defaultValue={draft.subject} />
      </Field>

      <Field name="message" label={t('message')} description={t('hint')} errors={errors}>
        {/* Tall enough to invite more than a line, which is the point of the page. */}
        <Textarea rows={12} required defaultValue={draft.message} />
      </Field>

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
    </Form>
  )
}

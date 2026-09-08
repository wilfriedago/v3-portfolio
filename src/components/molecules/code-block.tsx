'use client'

import { type ComponentProps, useRef, useState } from 'react'

import * as stylex from '@stylexjs/stylex'
import { CheckIcon, CopyIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { icon } from '~/styles/icon'
import { color, font, fontSize, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  button: {
    alignItems: 'center',
    backgroundColor: { ':hover': color.surfaceRaised, default: color.surface },
    borderColor: { ':hover': color.borderStrong, default: color.border },
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: { ':hover': color.fg, default: color.fgMuted },
    cursor: 'pointer',
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    justifyContent: 'center',
    padding: space.x2,
    position: 'absolute',
    right: space.x3,
    top: space.x3,
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color, border-color, opacity',
    transitionTimingFunction: motion.ease
  },
  copied: {
    color: color.accent
  },
  wrapper: {
    position: 'relative'
  }
})

/**
 * A fenced code block, with its own copy button.
 *
 * Registered as the `pre` renderer for MDX, so every fence in every entry gets
 * one without the author marking it up. The line numbers beside it are not
 * here: `prose.css` draws them with a CSS counter, which keeps them out of the
 * DOM and therefore out of what this button copies.
 *
 * The text comes from the rendered node rather than from a prop. Velite has
 * already compiled the fence to highlighted markup by this point, so the
 * original source is no longer around to pass down — and `textContent` is the
 * same thing a visitor would get by selecting the block by hand.
 */
export function CodeBlock({ children, ...props }: ComponentProps<'pre'>) {
  const t = useTranslations('common')
  const preRef = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)

  async function copy() {
    const text = preRef.current?.textContent

    if (!text) {
      return
    }

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      // Long enough to read, short enough that the next copy still feels live.
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard denied. The code is selectable, so saying nothing beats
      // claiming a copy that did not happen.
      setCopied(false)
    }
  }

  return (
    <div {...stylex.props(styles.wrapper)}>
      {/* `prose.css` owns the surface, padding and scrolling of the block. */}
      <pre ref={preRef} {...props}>
        {children}
      </pre>
      <button
        type="button"
        aria-label={t('copyCode')}
        onClick={() => void copy()}
        {...stylex.props(styles.button, copied && styles.copied)}
      >
        {copied ? (
          <CheckIcon aria-hidden="true" {...stylex.props(icon.inline)} />
        ) : (
          <CopyIcon aria-hidden="true" {...stylex.props(icon.inline)} />
        )}
      </button>
      {/* The icon swap is silent to a screen reader; this is not. */}
      <span role="status" aria-live="polite" className="visually-hidden">
        {copied ? t('copied') : ''}
      </span>
    </div>
  )
}

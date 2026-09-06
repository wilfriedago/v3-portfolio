'use client'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

import { LanguageSwitcher } from '~/components/language-switcher'
import { Monogram } from '~/components/monogram'
import { site } from '~/config/site'
import { Link, usePathname } from '~/i18n/navigation'
import type { Project } from '~/lib/content'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, layout, letterSpacing, motion, radius, shadow, space } from '~/styles/tokens.stylex'

/* Projects sits between Work and Writing as a dropdown, not a plain link. */
const itemsBeforeProjects = [{ href: '/work', key: 'work' }] as const
const itemsAfterProjects = [
  { href: '/writing', key: 'writing' },
  { href: '/about', key: 'about' },
  { href: '/now', key: 'now' },
  { href: '/uses', key: 'uses' }
] as const

const styles = stylex.create({
  nav: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 500,
    height: layout.navHeight,
    backgroundColor: 'color-mix(in srgb, var(--color-bg) 82%, transparent)',
    backdropFilter: 'blur(12px) saturate(1.4)',
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: color.border
  },
  inner: {
    height: '100%',
    maxWidth: layout.maxWidth,
    marginInline: 'auto',
    paddingInline: layout.gutter,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.x6
  },
  logo: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x3,
    fontFamily: font.display,
    fontSize: fontSize.lg,
    color: { default: color.text, ':hover': color.accent },
    letterSpacing: letterSpacing.tight,
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  logoText: {
    display: { default: 'inline', [media.sm]: 'none' }
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: { default: space.x1, [media.md]: space.none },
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  link: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x1,
    paddingBlock: space.x2,
    paddingInline: { default: space.x3, [media.md]: space.x2 },
    borderRadius: radius.md,
    fontFamily: font.mono,
    fontSize: { default: fontSize.sm, [media.md]: fontSize.xs },
    color: { default: color.textSecondary, ':hover': color.text },
    backgroundColor: { default: 'transparent', ':hover': color.surface },
    transitionProperty: 'color, background-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  active: {
    color: color.accent
  },
  chevron: {
    fontSize: '9px',
    transform: 'none',
    transitionProperty: 'transform',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  chevronOpen: {
    transform: 'rotate(180deg)'
  },
  resume: {
    marginLeft: space.x2,
    paddingBlock: space.x2,
    paddingInline: space.x4,
    borderRadius: radius.full,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: { default: color.accentBorder, ':hover': color.accent },
    backgroundColor: { default: color.accentSurface, ':hover': 'transparent' },
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    display: { default: 'inline-flex', [media.sm]: 'none' },
    alignItems: 'center',
    gap: space.x1,
    transitionProperty: 'color, background-color, border-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },

  dropdownRoot: {
    position: 'relative'
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    left: 0,
    minWidth: '232px',
    padding: space.x2,
    listStyle: 'none',
    margin: 0,
    borderRadius: radius.lg,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: color.border,
    backgroundColor: color.surfaceRaised,
    boxShadow: shadow.lg
  },
  dropdownLabel: {
    paddingBlock: space.x2,
    paddingInline: space.x3,
    fontFamily: font.mono,
    fontSize: '10px',
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    color: color.textTertiary
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.x4,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    borderRadius: radius.md,
    fontSize: fontSize.base,
    color: { default: color.textSecondary, ':hover': color.text },
    backgroundColor: { default: 'transparent', ':hover': color.surfaceOverlay },
    transitionProperty: 'color, background-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  dropdownRule: {
    height: '1px',
    marginBlock: space.x2,
    marginInline: space.x3,
    backgroundColor: color.border
  },
  dropdownCta: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.x4,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    borderRadius: radius.md,
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    color: color.accent,
    backgroundColor: { default: color.accentSurface, ':hover': color.surfaceOverlay },
    transitionProperty: 'background-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  }
})

interface NavProps {
  /**
   * Live projects for the dropdown. Passed in from the server layout rather
   * than imported here, so the content layer never reaches a client bundle.
   */
  liveProjects: Pick<Project, 'slug' | 'title' | 'liveUrl'>[]
}

function ProjectsDropdown({ liveProjects }: NavProps) {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Navigating anywhere closes the menu. Adjusted during render rather than in
  // an effect, so the menu never paints open on the page it just left.
  const [lastPathname, setLastPathname] = useState(pathname)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return undefined
    function onPointerDown(event: PointerEvent) {
      const target = event.target
      if (target instanceof Node && rootRef.current && !rootRef.current.contains(target)) {
        setOpen(false)
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // Clear any pending close on unmount so it cannot fire against a stale root.
  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current)
    }
  }, [])

  function cancelScheduledClose() {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
  }

  // A short delay absorbs the gap between the trigger and the menu, so crossing
  // it does not register as leaving before the menu opens below.
  function scheduleClose() {
    cancelScheduledClose()
    closeTimeoutRef.current = setTimeout(() => setOpen(false), 150)
  }

  const onProjectsPage = pathname.startsWith('/projects')

  if (liveProjects.length === 0) {
    return (
      <li>
        <Link href="/projects" {...stylex.props(styles.link, onProjectsPage && styles.active)}>
          {t('projects')}
        </Link>
      </li>
    )
  }

  return (
    <li>
      {/* Hover intent lives on a plain wrapper: an <li> carries list semantics
          and should not own mouse handlers. Keyboard users get the same result
          from the button's click handler and Escape. */}
      <div
        ref={rootRef}
        onMouseEnter={() => {
          cancelScheduledClose()
          setOpen(true)
        }}
        onMouseLeave={scheduleClose}
        {...stylex.props(styles.dropdownRoot)}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen((value) => !value)}
          {...stylex.props(styles.link, (onProjectsPage || open) && styles.active)}
        >
          {t('projects')}
          <span aria-hidden="true" {...stylex.props(styles.chevron, open && styles.chevronOpen)}>
            ▾
          </span>
        </button>
        {open ? (
          <ul role="menu" aria-label={t('projects')} {...stylex.props(styles.dropdown)}>
            <li role="none" {...stylex.props(styles.dropdownLabel)}>
              {t('live')}
            </li>
            {liveProjects.map((entry) => (
              <li role="none" key={entry.slug}>
                <a
                  role="menuitem"
                  href={entry.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  {...stylex.props(styles.dropdownItem)}
                >
                  {entry.title}
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
            <li role="none">
              <hr {...stylex.props(styles.dropdownRule)} />
            </li>
            <li role="none">
              <Link role="menuitem" href="/projects" {...stylex.props(styles.dropdownCta)}>
                {t('allProjects')}
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          </ul>
        ) : null}
      </div>
    </li>
  )
}

export function Nav({ liveProjects }: NavProps) {
  const t = useTranslations('nav')
  const pathname = usePathname()

  /** A section is current when the URL is that page or anything beneath it. */
  function isActive(href: string): boolean {
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <nav aria-label={t('label')} {...stylex.props(styles.nav)}>
      <div {...stylex.props(styles.inner)}>
        <Link href="/" aria-label={t('home', { name: site.name })} {...stylex.props(styles.logo)}>
          <Monogram />
          <span {...stylex.props(styles.logoText)}>{site.name}</span>
        </Link>

        <ul {...stylex.props(styles.links)}>
          {itemsBeforeProjects.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                {...stylex.props(styles.link, isActive(item.href) && styles.active)}
              >
                {t(item.key)}
              </Link>
            </li>
          ))}

          <ProjectsDropdown liveProjects={liveProjects} />

          {itemsAfterProjects.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                {...stylex.props(styles.link, isActive(item.href) && styles.active)}
              >
                {t(item.key)}
              </Link>
            </li>
          ))}

          <li>
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={t('resumeAria')}
              {...stylex.props(styles.resume)}
            >
              {t('resume')}
              <span aria-hidden="true">↗</span>
            </a>
          </li>

          <li>
            <LanguageSwitcher />
          </li>
        </ul>
      </div>
    </nav>
  )
}

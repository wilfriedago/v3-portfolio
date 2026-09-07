'use client'

import { useEffect, useRef, useState } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon, ArrowUpRightIcon, ChevronDownIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { Button } from '~/components/atoms/button'
import { Monogram } from '~/components/atoms/monogram'
import { LanguageSwitcher } from '~/components/molecules/language-switcher'
import { ThemeToggle } from '~/components/molecules/theme-toggle'

import { resumeUrl, site } from '~/config/site'
import { Link, usePathname } from '~/i18n/navigation'
import { type Project } from '~/lib/content'
import { icon } from '~/styles/icon'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, layout, letterSpacing, motion, radius, shadow, space } from '~/styles/tokens.stylex'

/* Projects sits between Work and Notes as a dropdown, not a plain link. */
const itemsBeforeProjects = [{ href: '/work', key: 'work' }] as const,
  itemsAfterProjects = [
    { href: '/notes', key: 'notes' },
    { href: '/about', key: 'about' },
    { href: '/now', key: 'now' },
    { href: '/uses', key: 'uses' }
  ] as const,
  styles = stylex.create({
    active: {
      color: color.accent
    },
    chevron: {
      // No font size: the icon is sized in `em`, so it tracks the trigger's
      // own text. The 9px the old ▾ glyph used reads as a hairline once the
      // glyph is a stroked chevron.
      transform: 'none',
      transitionDuration: motion.fast,
      transitionProperty: 'transform',
      transitionTimingFunction: motion.ease
    },
    chevronOpen: {
      transform: 'rotate(180deg)'
    },
    dropdown: {
      backgroundColor: color.surfaceRaised,
      borderColor: color.border,
      borderRadius: radius.lg,
      borderStyle: 'solid',
      borderWidth: '1px',
      boxShadow: shadow.lg,
      left: 0,
      listStyle: 'none',
      margin: 0,
      minWidth: '232px',
      padding: space.x2,
      position: 'absolute',
      top: 'calc(100% + 8px)'
    },
    dropdownCta: {
      alignItems: 'center',
      backgroundColor: { ':hover': color.surfaceOverlay, default: color.accentSurface },
      borderRadius: radius.md,
      color: color.accent,
      display: 'flex',
      fontFamily: font.mono,
      fontSize: fontSize.sm,
      gap: space.x4,
      justifyContent: 'space-between',
      paddingBlock: space.x2,
      paddingInline: space.x3,
      transitionDuration: motion.fast,
      transitionProperty: 'background-color',
      transitionTimingFunction: motion.ease
    },
    dropdownItem: {
      alignItems: 'center',
      backgroundColor: { ':hover': color.surfaceOverlay, default: 'transparent' },
      borderRadius: radius.md,
      color: { ':hover': color.fg, default: color.fgMuted },
      display: 'flex',
      fontSize: fontSize.base,
      gap: space.x4,
      justifyContent: 'space-between',
      paddingBlock: space.x2,
      paddingInline: space.x3,
      transitionDuration: motion.fast,
      transitionProperty: 'color, background-color',
      transitionTimingFunction: motion.ease
    },
    dropdownLabel: {
      color: color.fgSubtle,
      fontFamily: font.mono,
      fontSize: fontSize.xs3,
      letterSpacing: letterSpacing.wider,
      paddingBlock: space.x2,
      paddingInline: space.x3,
      textTransform: 'uppercase'
    },
    dropdownRoot: {
      position: 'relative'
    },
    dropdownRule: {
      backgroundColor: color.border,
      height: '1px',
      marginBlock: space.x2,
      marginInline: space.x3
    },
    inner: {
      alignItems: 'center',
      display: 'flex',
      gap: space.x6,
      height: '100%',
      justifyContent: 'space-between',
      marginInline: 'auto',
      maxWidth: layout.maxWidth,
      paddingInline: layout.gutter
    },
    link: {
      alignItems: 'center',
      backgroundColor: { ':hover': color.surface, default: 'transparent' },
      borderRadius: radius.md,
      color: { ':hover': color.fg, default: color.fgMuted },
      display: 'inline-flex',
      fontFamily: font.mono,
      fontSize: { default: fontSize.sm, [media.md]: fontSize.xs },
      gap: space.x1,
      paddingBlock: space.x2,
      paddingInline: { default: space.x3, [media.md]: space.x2 },
      position: 'relative',
      transitionDuration: motion.fast,
      transitionProperty: 'color, background-color',
      transitionTimingFunction: motion.ease
    },
    links: {
      alignItems: 'center',
      display: 'flex',
      gap: { default: space.x1, [media.md]: space.none },
      listStyle: 'none',
      margin: 0,
      padding: 0
    },
    logo: {
      alignItems: 'center',
      color: { ':hover': color.accent, default: color.fg },
      display: 'inline-flex',
      fontFamily: font.display,
      fontSize: fontSize.lg,
      gap: space.x3,
      letterSpacing: letterSpacing.tight,
      transitionDuration: motion.fast,
      transitionProperty: 'color',
      transitionTimingFunction: motion.ease
    },
    logoText: {
      display: { default: 'inline', [media.sm]: 'none' }
    },
    nav: {
      backdropFilter: 'blur(12px) saturate(1.4)',
      backgroundColor: 'color-mix(in srgb, var(--color-bg) 82%, transparent)',
      borderBottomColor: color.border,
      borderBottomStyle: 'solid',
      borderBottomWidth: '1px',
      height: layout.navHeight,
      left: 0,
      position: 'fixed',
      right: 0,
      top: 0,
      // Lifts the bar out of the page snapshot so it stays put while pages
      // slide underneath; see view-transitions.css.
      viewTransitionName: 'persistent-nav',
      zIndex: 500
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
  const t = useTranslations('nav'),
    pathname = usePathname(),
    [open, setOpen] = useState(false),
    rootRef = useRef<HTMLDivElement>(null),
    closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null),
    // Navigating anywhere closes the menu. Adjusted during render rather than in
    // an effect, so the menu never paints open on the page it just left.
    [lastPathname, setLastPathname] = useState(pathname)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) {
      return undefined
    }
    function onPointerDown(event: PointerEvent) {
      const { target } = event
      if (target instanceof Node && rootRef.current && !rootRef.current.contains(target)) {
        setOpen(false)
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // Clear any pending close on unmount so it cannot fire against a stale root.
  useEffect(
    () => () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current)
      }
    },
    []
  )

  function cancelScheduledClose() {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }
  }

  // A short delay absorbs the gap between the trigger and the menu, so crossing
  // It does not register as leaving before the menu opens below.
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
          <ChevronDownIcon
            aria-hidden="true"
            {...stylex.props(icon.inline, styles.chevron, open && styles.chevronOpen)}
          />
        </button>
        {open && (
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
                  <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
                </a>
              </li>
            ))}
            <li role="none">
              <hr {...stylex.props(styles.dropdownRule)} />
            </li>
            <li role="none">
              <Link role="menuitem" href="/projects" {...stylex.props(styles.dropdownCta)}>
                {t('allProjects')}
                <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
              </Link>
            </li>
          </ul>
        )}
      </div>
    </li>
  )
}

export function Nav({ liveProjects }: NavProps) {
  const t = useTranslations('nav'),
    locale = useLocale(),
    pathname = usePathname()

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
            <Button href={resumeUrl(locale)} external variant="outline" size="sm" label={t('resumeAria')}>
              {t('resume')}
              <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
            </Button>
          </li>

          <li>
            <LanguageSwitcher />
          </li>

          <li>
            <ThemeToggle />
          </li>
        </ul>
      </div>
    </nav>
  )
}

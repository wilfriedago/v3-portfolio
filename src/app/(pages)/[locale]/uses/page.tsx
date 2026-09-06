import * as stylex from '@stylexjs/stylex'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { Container } from '~/components/container'
import { PageHeader } from '~/components/page-header'
import { site } from '~/config/site'
import { routing, type Locale } from '~/i18n/routing'

import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, letterSpacing, lineHeight, motion, radius, space } from '~/styles/tokens.stylex'

const DESCRIPTION = `The hardware, software and tools ${site.name} works with day to day.`

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'uses' })
  const path = '/uses'

  return {
    title: t('title'),
    description: DESCRIPTION,
    alternates: localizedAlternates(locale, path),
    openGraph: { title: t('title'), description: DESCRIPTION, url: localizedUrl(locale, path), type: 'website' }
  }
}

const styles = stylex.create({
  page: { paddingBlock: space.x20 },
  groups: { display: 'flex', flexDirection: 'column', gap: space.x16 },
  group: {
    display: 'grid',
    gridTemplateColumns: { default: '180px 1fr', [media.md]: '1fr' },
    gap: { default: space.x8, [media.md]: space.x5 },
    alignItems: 'start'
  },
  groupTitle: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    color: color.textTertiary,
    paddingTop: space.x2
  },
  items: { display: 'flex', flexDirection: 'column', gap: space.x1, listStyle: 'none', margin: 0, padding: 0 },
  item: {
    display: 'grid',
    gridTemplateColumns: { default: '200px 1fr', [media.sm]: '1fr' },
    gap: { default: space.x5, [media.sm]: space.x1 },
    alignItems: 'baseline',
    paddingBlock: space.x4,
    paddingInline: space.x3,
    borderRadius: radius.md,
    backgroundColor: { default: 'transparent', ':hover': color.surface },
    transitionProperty: 'background-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  name: { color: color.text, fontSize: fontSize.md },
  link: {
    color: { default: color.text, ':hover': color.accent },
    textDecorationLine: 'underline',
    textDecorationColor: color.accentBorder,
    textUnderlineOffset: '3px',
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  note: { color: color.textSecondary, fontSize: fontSize.base, lineHeight: lineHeight.normal },
  footer: {
    marginTop: space.x16,
    paddingTop: space.x6,
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: color.border,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.textTertiary
  }
})

interface UsesItem {
  name: string
  /** Why this one, not the obvious alternative. Skip the marketing copy. */
  note: string
  href?: string
}

/*
 * TODO(wilfried): replace every entry below with what you actually use.
 * The `note` is the interesting half — say why you picked it, not what it is.
 */
const groups: { title: string; items: UsesItem[] }[] = [
  {
    title: 'Editor & terminal',
    items: [
      { name: 'Editor', note: 'Your editor of choice, and the one setting you would not give up.' },
      { name: 'Terminal', note: 'Which terminal, and the shell running inside it.' },
      { name: 'Fonts', note: 'What you read code in all day.' }
    ]
  },
  {
    title: 'Languages & tools',
    items: [
      { name: 'Next.js', note: 'App Router and server components — this site runs on it.', href: 'https://nextjs.org' },
      { name: 'StyleX', note: 'Compile-time atomic CSS with typed design tokens.', href: 'https://stylexjs.com' },
      { name: 'Velite', note: 'Type-safe content layer: MDX in, validated data out.', href: 'https://velite.js.org' },
      { name: 'TypeScript', note: 'Strict mode, everywhere, no exceptions.' }
    ]
  },
  {
    title: 'Hardware',
    items: [
      { name: 'Laptop', note: 'The machine everything happens on.' },
      { name: 'Display', note: 'What you look at, and whether it was worth it.' },
      { name: 'Keyboard', note: 'The one you will defend in an argument.' }
    ]
  },
  {
    title: 'Desk & elsewhere',
    items: [
      { name: 'Notes', note: 'Where thinking goes before it becomes code.' },
      { name: 'Music', note: 'What is on while you work.' }
    ]
  }
]

/**
 * The tools behind the work, following the uses.tech convention. Deliberately
 * opinionated — the note on each entry matters more than the entry itself.
 */
export default async function UsesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'uses' })

  return (
    <section aria-labelledby="uses-title" {...stylex.props(styles.page)}>
      <Container>
        <PageHeader
          eyebrow={t('title')}
          title={t('title')}
          titleId="uses-title"
          intro={
            <>
              {t('introBefore')}{' '}
              <a href="https://uses.tech" target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                uses.tech
              </a>{' '}
              {t('introAfter')}
            </>
          }
        />

        <div {...stylex.props(styles.groups)}>
          {groups.map((group) => (
            <section key={group.title} aria-labelledby={`uses-${group.title}`} {...stylex.props(styles.group)}>
              <h2 id={`uses-${group.title}`} {...stylex.props(styles.groupTitle)}>
                {group.title}
              </h2>
              <ul {...stylex.props(styles.items)}>
                {group.items.map((item) => (
                  <li key={item.name} {...stylex.props(styles.item)}>
                    <span {...stylex.props(styles.name)}>
                      {item.href ? (
                        <a href={item.href} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                          {item.name} <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        item.name
                      )}
                    </span>
                    <span {...stylex.props(styles.note)}>{item.note}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p {...stylex.props(styles.footer)}>{t('disclaimer')}</p>
      </Container>
    </section>
  )
}

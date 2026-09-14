import { type Metadata } from 'next'

import * as stylex from '@stylexjs/stylex'
import { ArrowUpRightIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { JsonLd } from '~/components/atoms/json-ld'
import { PageHeader } from '~/components/organisms/page-header'

import { site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { type Locale } from '~/i18n/routing'
import { createSimplePageGraph } from '~/lib/schema'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { icon } from '~/styles/icon'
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
    alternates: localizedAlternates(locale, path),
    description: DESCRIPTION,
    openGraph: { description: DESCRIPTION, title: t('title'), type: 'website', url: localizedUrl(locale, path) },
    title: t('title')
  }
}

const styles = stylex.create({
  footer: {
    borderTopColor: color.border,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginTop: space.x16,
    paddingTop: space.x6
  },
  group: {
    alignItems: 'start',
    display: 'grid',
    gap: { default: space.x8, [media.md]: space.x5 },
    gridTemplateColumns: { default: '180px 1fr', [media.md]: '1fr' }
  },
  groupTitle: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    paddingTop: space.x2,
    textTransform: 'uppercase'
  },
  groups: { display: 'flex', flexDirection: 'column', gap: space.x16 },
  item: {
    alignItems: 'baseline',
    backgroundColor: { ':hover': color.surface, default: 'transparent' },
    borderRadius: radius.md,
    display: 'grid',
    gap: { default: space.x5, [media.sm]: space.x1 },
    gridTemplateColumns: { default: '200px 1fr', [media.sm]: '1fr' },
    paddingBlock: space.x4,
    paddingInline: space.x3,
    transitionDuration: motion.fast,
    transitionProperty: 'background-color',
    transitionTimingFunction: motion.ease
  },
  items: { display: 'flex', flexDirection: 'column', gap: space.x1, listStyle: 'none', margin: 0, padding: 0 },
  link: {
    color: { ':hover': color.accent, default: color.fg },
    display: 'inline-flex',
    gap: space.x1,
    alignItems: 'center',
    textDecorationColor: color.accentBorder,
    textDecorationLine: 'underline',
    textUnderlineOffset: '3px',
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  name: { color: color.fg, fontSize: fontSize.md },
  note: { color: color.fgMuted, fontSize: fontSize.base, lineHeight: lineHeight.normal },
  page: { paddingBlock: space.x20 }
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
    items: [
      { name: 'Editor', note: 'Your editor of choice, and the one setting you would not give up.' },
      { name: 'Terminal', note: 'Which terminal, and the shell running inside it.' },
      { name: 'Fonts', note: 'What you read code in all day.' }
    ],
    title: 'Editor & terminal'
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
    items: [
      { name: 'Laptop', note: 'The machine everything happens on.' },
      { name: 'Display', note: 'What you look at, and whether it was worth it.' },
      { name: 'Keyboard', note: 'The one you will defend in an argument.' }
    ],
    title: 'Hardware'
  },
  {
    items: [
      { name: 'Notes', note: 'Where thinking goes before it becomes code.' },
      { name: 'Music', note: 'What is on while you work.' }
    ],
    title: 'Desk & elsewhere'
  }
]

/**
 * The tools behind the work, following the uses.tech convention. Deliberately
 * opinionated — the note on each entry matters more than the entry itself.
 */
export default async function UsesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'uses' })

  return (
    <section aria-labelledby="uses-title" {...stylex.props(styles.page)}>
      <JsonLd graph={createSimplePageGraph(locale, '/uses', { description: DESCRIPTION, name: t('title') })} />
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
                          {item.name} <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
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

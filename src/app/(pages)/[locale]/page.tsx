import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { JsonLd } from '~/components/atoms/json-ld'
import { PageTransition } from '~/components/atoms/page-transition'
import { NoteItem } from '~/components/molecules/note-item'
import { Hero } from '~/components/organisms/hero'
import { NowCard } from '~/components/organisms/now-card'
import { ProjectCard } from '~/components/organisms/project-card'
import { Section } from '~/components/organisms/section'
import { WorkCard } from '~/components/organisms/work-card'

import { NOW_DATE, site } from '~/config/site'
import { Link } from '~/i18n/navigation'
import { routing } from '~/i18n/routing'
import { type Locale } from '~/i18n/routing'
import { formatDate, getWorkEntries, getNoteEntries } from '~/lib/content'
import { createHomeGraph } from '~/lib/schema'
import { titleTransitionName } from '~/lib/view-transitions'
import { icon } from '~/styles/icon'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  footerLink: {
    alignItems: 'center',
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    gap: space.x2,
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  muted: { color: color.fgMuted },
  projectsGrid: {
    display: 'grid',
    gap: space.x6,
    gridTemplateColumns: { default: 'repeat(3, 1fr)', [media.lg]: 'repeat(2, 1fr)', [media.sm]: '1fr' }
  },
  sectionFooter: { display: 'flex', justifyContent: 'flex-end', marginTop: space.x10 },
  workGrid: { display: 'grid', gap: space.x6 },
  workRow: {
    display: 'grid',
    gap: space.x6,
    gridTemplateColumns: { default: '1fr 1fr', [media.md]: '1fr' }
  },
  notesGrid: { display: 'grid', gap: space.x2 }
})

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'home' })
  const tWork = await getTranslations({ locale, namespace: 'work' })
  const tNotes = await getTranslations({ locale, namespace: 'notes' })
  const tNow = await getTranslations({ locale, namespace: 'now' })
  /*
   * Work and projects are one collection now, but the home page still shows
   * them as two sections: a case study wants the long editorial card, a repo
   * wants the compact one, and `kind` is what tells them apart.
   */
  const featured = getWorkEntries(locale).filter((entry) => entry.featured)
  const featuredWork = featured.filter((entry) => entry.kind === 'case-study').slice(0, 3)
  const [primaryWork, ...secondaryWork] = featuredWork
  const featuredProjects = featured.filter((entry) => entry.kind !== 'case-study').slice(0, 3)
  const latestNotes = getNoteEntries(locale).slice(0, 3)
  // Sections are numbered by what actually renders, so an empty collection
  // never leaves a gap in the sequence.
  const sections = [
    featuredWork.length > 0 && 'work',
    featuredProjects.length > 0 && 'projects',
    latestNotes.length > 0 && 'notes',
    'now'
  ].filter((value): value is string => Boolean(value))
  const numberOf = (id: string) => String(sections.indexOf(id) + 1).padStart(2, '0')

  return (
    <PageTransition>
      <>
        <JsonLd graph={createHomeGraph(locale, { description: site.description, name: site.title })} />
        <Hero latest={latestNotes[0]} />

        {featuredWork.length > 0 && (
          <Section id="work" num={numberOf('work')} title={t('featuredWork')} meta={t('caseStudies')}>
            <div {...stylex.props(styles.workGrid)}>
              {primaryWork && (
                <WorkCard
                  href={primaryWork.permalink}
                  transitionName={titleTransitionName('works', primaryWork.slug)}
                  eyebrow={primaryWork.eyebrow ?? tWork('caseStudy')}
                  title={primaryWork.title}
                  description={primaryWork.description}
                  tech={primaryWork.tech}
                  stat={primaryWork.stat}
                  diagram={primaryWork.diagram}
                  linkLabel={tWork('readCaseStudy')}
                />
              )}
              {secondaryWork.length > 0 && (
                <div {...stylex.props(styles.workRow)}>
                  {secondaryWork.map((entry) => (
                    <WorkCard
                      key={entry.slug}
                      transitionName={titleTransitionName('works', entry.slug)}
                      variant="small"
                      href={entry.permalink}
                      eyebrow={entry.eyebrow ?? tWork('caseStudy')}
                      title={entry.title}
                      description={entry.description}
                      tech={entry.tech}
                      stat={entry.stat}
                      diagram={entry.diagram}
                      linkLabel={tWork('caseStudy')}
                    />
                  ))}
                </div>
              )}
            </div>
            <div {...stylex.props(styles.sectionFooter)}>
              <Link href="/works" transitionTypes={['nav-forward']} {...stylex.props(styles.footerLink)}>
                {t('viewAllWork')} <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
              </Link>
            </div>
          </Section>
        )}

        {featuredProjects.length > 0 && (
          <Section id="projects" num={numberOf('projects')} title={t('openSource')} meta={t('publicWork')}>
            <div {...stylex.props(styles.projectsGrid)}>
              {featuredProjects.map((entry) => (
                <ProjectCard key={entry.slug} project={entry} />
              ))}
            </div>
            <div {...stylex.props(styles.sectionFooter)}>
              <Link href="/works?kind=personal" transitionTypes={['nav-forward']} {...stylex.props(styles.footerLink)}>
                {t('viewAllProjects')} <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
              </Link>
            </div>
          </Section>
        )}

        {latestNotes.length > 0 && (
          <Section id="notes" num={numberOf('notes')} title={t('notes')} meta={t('notes')}>
            <div {...stylex.props(styles.notesGrid)}>
              {latestNotes.map((entry) => (
                <NoteItem
                  key={entry.slug}
                  transitionName={titleTransitionName('notes', entry.slug)}
                  href={entry.permalink}
                  date={formatDate(entry.date, locale)}
                  title={entry.title}
                  excerpt={entry.excerpt}
                  readTime={tNotes('readTime', { minutes: Math.max(1, Math.round(entry.metadata.readingTime)) })}
                />
              ))}
            </div>
            <div {...stylex.props(styles.sectionFooter)}>
              <Link href="/notes" transitionTypes={['nav-forward']} {...stylex.props(styles.footerLink)}>
                {t('allNotes')} <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
              </Link>
            </div>
          </Section>
        )}

        {/* TODO(wilfried): replace these four entries with what is actually true. */}
        <Section id="now" num={numberOf('now')} title={t('now')} meta={t('focusedOn')}>
          <NowCard
            headingPrefix={tNow('title')}
            headingAccent=""
            date={NOW_DATE}
            entries={[
              { label: tNow('building'), value: tNow('buildingBody') },
              { label: tNow('learning'), value: tNow('learningBody') },
              {
                label: tNow('reading'),
                value: <span {...stylex.props(styles.muted)}>{tNow('readingBody')}</span>
              },
              {
                label: tNow('outsideWork'),
                value: <span {...stylex.props(styles.muted)}>{tNow('outsideBody')}</span>
              }
            ]}
            footerLink={{ href: '/now', label: tNow('fullPage') }}
          />
        </Section>
      </>
    </PageTransition>
  )
}

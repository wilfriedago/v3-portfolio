import * as stylex from '@stylexjs/stylex'
import { getTranslations } from 'next-intl/server'

import { WritingItem } from '~/components/molecules/writing-item'
import { Hero } from '~/components/organisms/hero'
import { NowCard } from '~/components/organisms/now-card'
import { ProjectCard } from '~/components/organisms/project-card'
import { Section } from '~/components/organisms/section'
import { WorkCard } from '~/components/organisms/work-card'

import { NOW_DATE } from '~/config/site'
import { Link } from '~/i18n/navigation'
import { routing } from '~/i18n/routing'
import  { type Locale } from '~/i18n/routing'
import { formatDate, getProjectEntries, getWorkEntries, getWritingEntries } from '~/lib/content'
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
  writingGrid: { display: 'grid', gap: space.x2 }
})

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params,
    t = await getTranslations({ locale, namespace: 'home' }),
    tWork = await getTranslations({ locale, namespace: 'work' }),
    tWriting = await getTranslations({ locale, namespace: 'writing' }),
    tNow = await getTranslations({ locale, namespace: 'now' }),
    featuredWork = getWorkEntries(locale)
      .filter((entry) => entry.featured)
      .slice(0, 3),
    [primaryWork, ...secondaryWork] = featuredWork,
    featuredProjects = getProjectEntries(locale)
      .filter((entry) => entry.featured)
      .slice(0, 3),
    latestWriting = getWritingEntries(locale).slice(0, 3),
    // Sections are numbered by what actually renders, so an empty collection
    // never leaves a gap in the sequence.
    sections = [
      featuredWork.length > 0 && 'work',
      featuredProjects.length > 0 && 'projects',
      latestWriting.length > 0 && 'writing',
      'now'
    ].filter((value): value is string => Boolean(value)),
    numberOf = (id: string) => String(sections.indexOf(id) + 1).padStart(2, '0')

  return (
    <>
      <Hero latest={latestWriting[0]} />

      {featuredWork.length > 0 ? (
        <Section id="work" num={numberOf('work')} title={t('featuredWork')} meta={t('caseStudies')}>
          <div {...stylex.props(styles.workGrid)}>
            {primaryWork ? (
              <WorkCard
                href={primaryWork.permalink}
                eyebrow={primaryWork.eyebrow}
                title={primaryWork.title}
                description={primaryWork.description}
                tech={primaryWork.tech}
                stat={primaryWork.stat}
                diagram={primaryWork.diagram}
                linkLabel={tWork('readCaseStudy')}
              />
            ) : null}
            {secondaryWork.length > 0 ? (
              <div {...stylex.props(styles.workRow)}>
                {secondaryWork.map((entry) => (
                  <WorkCard
                    key={entry.slug}
                    variant="small"
                    href={entry.permalink}
                    eyebrow={entry.eyebrow}
                    title={entry.title}
                    description={entry.description}
                    tech={entry.tech}
                    stat={entry.stat}
                    diagram={entry.diagram}
                    linkLabel={tWork('caseStudy')}
                  />
                ))}
              </div>
            ) : null}
          </div>
          <div {...stylex.props(styles.sectionFooter)}>
            <Link href="/work" {...stylex.props(styles.footerLink)}>
              {t('viewAllWork')} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Section>
      ) : null}

      {featuredProjects.length > 0 ? (
        <Section id="projects" num={numberOf('projects')} title={t('openSource')} meta={t('publicWork')}>
          <div {...stylex.props(styles.projectsGrid)}>
            {featuredProjects.map((entry) => (
              <ProjectCard key={entry.slug} project={entry} />
            ))}
          </div>
          <div {...stylex.props(styles.sectionFooter)}>
            <Link href="/projects" {...stylex.props(styles.footerLink)}>
              {t('viewAllProjects')} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Section>
      ) : null}

      {latestWriting.length > 0 ? (
        <Section id="writing" num={numberOf('writing')} title={t('writing')} meta={t('notes')}>
          <div {...stylex.props(styles.writingGrid)}>
            {latestWriting.map((entry) => (
              <WritingItem
                key={entry.slug}
                href={entry.permalink}
                date={formatDate(entry.date, locale)}
                title={entry.title}
                excerpt={entry.excerpt}
                readTime={tWriting('readTime', { minutes: Math.max(1, Math.round(entry.metadata.readingTime)) })}
              />
            ))}
          </div>
          <div {...stylex.props(styles.sectionFooter)}>
            <Link href="/writing" {...stylex.props(styles.footerLink)}>
              {t('allWriting')} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Section>
      ) : null}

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
  )
}

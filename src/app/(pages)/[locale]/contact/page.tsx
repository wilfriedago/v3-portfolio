import { type Metadata } from 'next'

import * as stylex from '@stylexjs/stylex'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { JsonLd } from '~/components/atoms/json-ld'
import { ContactForm } from '~/components/organisms/contact-form'
import { PageHeader } from '~/components/organisms/page-header'

import { routing } from '~/i18n/routing'
import { type Locale } from '~/i18n/routing'
import { pageAlternates } from '~/lib/markdown/discovery'
import { createContactGraph } from '~/lib/schema'
import { localizedUrl } from '~/lib/seo'
import { layout, section, space } from '~/styles/tokens.stylex'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'contact' })
  const path = '/contact'
  const description = t('description')

  return {
    alternates: pageAlternates(locale, path),
    description,
    openGraph: { description, title: t('title'), type: 'website', url: localizedUrl(locale, path) },
    title: t('title')
  }
}

const styles = stylex.create({
  form: {
    // The same measure the prose uses: a form is read before it is filled in.
    maxWidth: layout.proseWidth
  },
  page: {
    paddingBottom: section.paddingBlock,
    paddingTop: space.x12
  }
})

export default async function ContactPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'contact' })
  const tNav = await getTranslations({ locale, namespace: 'nav' })

  return (
    <section aria-labelledby="contact-title" {...stylex.props(styles.page)}>
      <JsonLd graph={createContactGraph(locale, { description: t('description'), name: t('title') })} />
      <Container>
        <PageHeader eyebrow={tNav('contact')} title={t('title')} titleId="contact-title" intro={t('intro')} />

        <div {...stylex.props(styles.form)}>
          <ContactForm />
        </div>
      </Container>
    </section>
  )
}

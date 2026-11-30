import { ArrowUpRight } from 'lucide-react'
import { ChapterTitle } from '@/components/chapter/ChapterTitle'
import { CONTACT } from '@/data/contact'
import { useTranslation } from '@/i18n/useTranslation'
import { CopyButton } from './CopyButton'
import { CopyEmailButton } from './CopyEmailButton'

export function Contact() {
  const { t } = useTranslation()

  return (
    <section id="contact" aria-labelledby="contact-title" className="container-page pt-24 md:pt-40">
      <ChapterTitle
        id="contact-title"
        eyebrow={t('sections.contact.eyebrow')}
        title={t('sections.contact.title')}
        className="max-w-225"
      />

      <p className="mt-6 text-body text-text md:mt-12">{t('contact.support')}</p>

      <p className="mt-8 text-body wrap-anywhere text-primary select-all">{CONTACT.email}</p>
      <CopyEmailButton email={CONTACT.email} />
      <a
        href={`mailto:${CONTACT.email}`}
        className="mt-2 flex min-h-11 w-fit items-center text-caption text-primary underline underline-offset-4 hover:text-accent"
      >
        {t('contact.openApp')}
      </a>

      <p className="mt-10 text-label text-primary/60">{t('contact.elsewhere')}</p>
      <ul className="mt-4 flex flex-col gap-3 text-body text-text">
        <li className="flex items-center gap-4">
          <span aria-hidden="true">Instagram</span>
          <a
            href={CONTACT.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 border border-primary/60 px-4 text-primary hover:bg-primary hover:text-bg"
          >
            <span className="sr-only">Instagram</span>
            <span>@{CONTACT.instagram.handle}</span>
            <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only">{t('common.newTab')}</span>
          </a>
        </li>
        <li className="flex min-h-11 flex-wrap items-center gap-x-2 lg:min-h-10">
          <span>Discord</span>
          <span className="select-all">{CONTACT.discord}</span>
          <CopyButton value={CONTACT.discord} className="ml-auto lg:ml-2" />
        </li>
      </ul>
    </section>
  )
}

import { ArrowUpRight } from 'lucide-react'
import { ChapterTitle } from '@/components/chapter/ChapterTitle'
import { CornerMarks } from '@/components/ui/CornerMarks'
import { CONTACT } from '@/data/contact'
import { useTranslation } from '@/i18n/useTranslation'
import { CopyButton } from './CopyButton'
import { CopyEmailButton } from './CopyEmailButton'

export function Contact() {
  const { t } = useTranslation()
  return (
    // Cursor da mão (#65): joia no fundo; e-mail e Discord com o cursor do sistema para selecionar
    <section id="contact" aria-labelledby="contact-title" data-cursor="thumb" className="container-page pt-24 md:pt-40">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-8">
        <div>
          <ChapterTitle id="contact-title" eyebrow={t('sections.contact.eyebrow')} title={t('sections.contact.title')} className="max-w-225" />
          <p className="mt-6 text-body text-text md:mt-12">{t('contact.support')}</p>
        </div>
        {/* D29: e-mail, ações e redes num cartão com moldura (mesmo vocabulário dos depoimentos) */}
        <div className="relative border border-primary/70 px-5 py-6 md:p-8">
          <CornerMarks />
          <p data-cursor="native" className="text-lead wrap-anywhere text-primary select-all">{CONTACT.email}</p>
          <CopyEmailButton email={CONTACT.email} />
          <a href={`mailto:${CONTACT.email}`} className="mt-2 flex min-h-11 w-fit items-center text-caption text-primary underline underline-offset-4 hover:text-accent">{t('contact.openApp')}</a>
          <p className="mt-6 border-t border-primary/40 pt-5 text-label text-primary/60">{t('contact.elsewhere')}</p>
          <ul className="mt-4 flex flex-col gap-3 text-body text-text">
            <li className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 md:grid-cols-[6.5rem_minmax(0,1fr)]">
              <span aria-hidden="true">Instagram</span>
              <a href={CONTACT.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-fit items-center gap-2 border border-primary/60 px-4 text-primary hover:bg-primary hover:text-bg">
                <span className="sr-only">Instagram</span>
                <span>@{CONTACT.instagram.handle}</span>
                <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only">{t('common.newTab')}</span>
              </a>
            </li>
            <li className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 md:grid-cols-[6.5rem_minmax(0,1fr)]">
              <span>Discord</span>
              <div className="flex flex-wrap items-center">
                <span data-cursor="native" className="inline-flex min-h-11 items-center border border-primary/60 px-4 text-primary select-all">{CONTACT.discord}</span>
                <CopyButton value={CONTACT.discord} className="-ml-px lg:h-11" />
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}

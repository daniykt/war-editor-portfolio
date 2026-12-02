import { ArrowUpRight } from 'lucide-react'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import { CONTACT, CREDIT } from '@/data/contact'
import { useTranslation } from '@/i18n/useTranslation'

export function Footer() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer className="container-page mt-24 pb-[calc(2.5rem+env(safe-area-inset-bottom))] md:mt-30 lg:pb-16">
      <div className="grid grid-cols-[auto_auto_auto] items-center justify-between border-t border-primary/20 pt-4 lg:grid-cols-[40%_18.333%_auto_1fr]">
        <p className="text-label text-primary">War Editor</p>
        <a
          href={CONTACT.youtube.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-1 justify-self-start text-label text-primary hover:underline hover:underline-offset-4"
        >
          YouTube
          <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only">{t('common.newTab')}</span>
        </a>
        <LanguageToggle />
      </div>
      <div className="mt-2.5 flex flex-col gap-2 border-t border-primary/20 pt-4 text-label font-medium text-text/60 normal-case lg:flex-row lg:items-center lg:justify-between">
        <p>© {year} Felipe Guerra</p>
        <p>
          {t('footer.madeBy')}{' '}
          <a
            href={CREDIT.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-0.5 inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:text-accent"
          >
            {CREDIT.name}
            <span className="sr-only">{t('common.newTab')}</span>
          </a>
        </p>
      </div>
    </footer>
  )
}

import { ArrowUpRight } from 'lucide-react'
import pointUp from '@/assets/hands/point-up.png?no-inline' // arquivo à parte: não pesa no JS
import logo from '@/assets/logo.svg'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import { CONTACT, CREDIT } from '@/data/contact'
import { useTranslation } from '@/i18n/useTranslation'

export function Footer() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer className="container-page mt-24 pb-[calc(2.5rem+env(safe-area-inset-bottom))] md:mt-30 lg:pb-16">
      {/* A linha do topo é interrompida no meio pela mão (D30) */}
      <div className="relative flex justify-center">
        <span aria-hidden="true" className="absolute top-[39px] right-[calc(50%+2.6875rem)] left-0 h-px bg-primary/20" />
        <span aria-hidden="true" className="absolute top-[39px] right-0 left-[calc(50%+2.6875rem)] h-px bg-primary/20" />
        <a href="#top" className="group flex flex-col items-center gap-2.5 px-4 text-label text-primary">
          <img
            src={pointUp}
            alt=""
            width={45}
            height={78}
            loading="lazy"
            className="[image-rendering:pixelated] motion-safe:group-hover:animate-pulo"
          />
          {t('footer.backToTop')}
        </a>
      </div>
      {/* Abaixo de 700px o idioma vai para a 2ª linha; de 700 a 1023 fica no meio; em lg já está no header */}
      <div className="mt-8 grid grid-cols-[1fr_auto] items-center min-[700px]:max-lg:grid-cols-[1fr_auto_1fr]">
        <p className="flex min-h-11 items-center gap-3 font-display text-[1.75rem]/none text-primary">
          <img src={logo} alt="" width={38} height={40} />
          War Editor
        </p>
        <a
          href={CONTACT.youtube.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-1 justify-self-end text-label text-primary hover:underline hover:underline-offset-4 min-[700px]:max-lg:order-3"
        >
          YouTube
          <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only">{t('common.newTab')}</span>
        </a>
        <div className="col-span-2 -ml-3.5 justify-self-start min-[700px]:max-lg:order-2 min-[700px]:max-lg:col-span-1 min-[700px]:max-lg:ml-0 lg:hidden">
          <LanguageToggle />
        </div>
      </div>
      <div className="mt-4 flex flex-col border-t border-primary/20 pt-3 text-label font-medium text-text/60 normal-case min-[700px]:flex-row min-[700px]:items-center min-[700px]:justify-between">
        <p className="flex min-h-11 items-center">© {year} Felipe Guerra</p>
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

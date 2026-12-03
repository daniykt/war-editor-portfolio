import logo from '@/assets/logo.svg'
import { useActiveSection } from '@/hooks/useActiveSection'
import { useScrolled } from '@/hooks/useScrolled'
import { useSectionVisible } from '@/hooks/useSectionVisible'
import { cn } from '@/lib/utils'
import type { TranslationKey } from '@/i18n/types'
import { useTranslation } from '@/i18n/useTranslation'
import { LanguageToggle } from './LanguageToggle'
import { SoundToggle } from './SoundToggle'

type NavLink = {
  labelKey: TranslationKey
  mobileLabelKey?: TranslationKey
  href: string
  sections: string[] // ids das seções em que o link fica ativo
}

const links: NavLink[] = [
  { labelKey: 'nav.work', href: '#work', sections: ['work', 'motion'] },
  { labelKey: 'nav.about', href: '#about', sections: ['about'] },
  { labelKey: 'nav.contact', mobileLabelKey: 'nav.letsTalk', href: '#contact', sections: ['contact'] },
]

// Fora do componente: a referência não muda entre renders e o observer não é recriado
const sectionIds = links.flatMap((link) => link.sections)

export function Nav() {
  const { t } = useTranslation()
  const contactVisible = useSectionVisible('contact')
  const activeSection = useActiveSection(sectionIds)
  const scrolled = useScrolled()

  return (
    // lg: header único e fixo (D25). Transparente no topo; ao rolar ganha fundo e fica compacto
    <header
      className={cn(
        'lg:fixed lg:inset-x-0 lg:top-0 lg:z-20 lg:border-b lg:border-transparent lg:transition-[background-color,border-color] lg:duration-200 lg:ease-[steps(4)] motion-reduce:transition-none',
        scrolled && 'lg:border-primary/30 lg:bg-bg lg:transition-none',
      )}
    >
      <div
        className={cn(
          'flex h-24 items-center justify-between lg:container-page lg:transition-[height] lg:duration-200 lg:ease-[steps(4)] motion-reduce:transition-none',
          scrolled && 'lg:h-14',
        )}
      >
        <a href="#top" aria-label={t('nav.home')}>
          <img
            src={logo}
            alt={t('nav.logoAlt')}
            width={57}
            height={60}
            className={cn(
              'h-15 w-auto lg:transition-[height] lg:duration-200 lg:ease-[steps(4)] motion-reduce:transition-none',
              scrolled && 'lg:h-9',
            )}
          />
        </a>

        <nav aria-label={t('nav.main')} className="flex items-center gap-4 min-[360px]:gap-8">
          <ul
            className={cn(
              'fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-10 mx-auto flex max-w-120 items-center gap-2 border-2 border-primary bg-bg p-2 lg:static lg:mx-0 lg:max-w-none lg:gap-8 lg:border-0 lg:bg-transparent lg:p-0 max-lg:transition-[translate,opacity,visibility] max-lg:duration-300 max-lg:ease-[steps(4)] motion-reduce:transition-none',
              contactVisible && 'max-lg:invisible max-lg:translate-y-[calc(100%+2rem+env(safe-area-inset-bottom))] max-lg:opacity-0',
            )}
          >
            {links.map((link) => (
              <li key={link.href} className={cn(link.mobileLabelKey && 'flex-1 lg:flex-none')}>
                <a
                  href={link.href}
                  aria-current={activeSection !== null && link.sections.includes(activeSection) ? 'location' : undefined}
                  className={cn(
                    'flex h-12 min-w-14 items-center justify-center text-label underline decoration-2 decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-200 ease-[steps(4)] hover:decoration-primary/50 aria-[current=location]:decoration-primary motion-reduce:transition-none lg:h-11 lg:min-w-11',
                    link.mobileLabelKey && 'max-lg:no-underline',
                    link.mobileLabelKey ? 'bg-accent text-bg lg:bg-transparent lg:text-primary' : 'text-primary',
                  )}
                >
                  {link.mobileLabelKey ? (
                    <>
                      <span className="lg:hidden">{t(link.mobileLabelKey)}</span>
                      <span className="hidden lg:inline">{t(link.labelKey)}</span>
                    </>
                  ) : (
                    t(link.labelKey)
                  )}
                </a>
              </li>
            ))}
          </ul>

          <SoundToggle />
          <LanguageToggle />
        </nav>
      </div>
    </header>
  )
}

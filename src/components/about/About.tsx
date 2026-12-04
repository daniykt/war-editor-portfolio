import felipe from '@/assets/about/felipe.webp'
import { ChapterTitle } from '@/components/chapter/ChapterTitle'
import { LowerThird } from '@/components/lower-third/LowerThird'
import { TOOLS } from '@/data/tools'
import { useTranslation } from '@/i18n/useTranslation'
import { PortraitStage } from './PortraitStage'
import { TiltCard } from './TiltCard'
import { ToolIcon } from './ToolIcon'

export function About() {
  const { t } = useTranslation()

  return (
    // lg: a âncora rola 80px a mais, para o título e o retrato começarem logo abaixo do header
    <section id="about" aria-labelledby="about-title" className="container-page pt-24 md:pt-40 lg:-scroll-mt-20">
      <ChapterTitle
        number={4}
        id="about-title"
        eyebrow={t('sections.about.eyebrow')}
        title={t('sections.about.title')}
        fit
      />

      <div className="mt-8 grid gap-8 md:mt-18 lg:mt-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-16">
        {/* lg: o retrato (4:5) acompanha a altura da tela; 18rem é o mínimo em telas baixas */}
        <div className="w-full max-w-lg lg:w-[min(32.5rem,max(18rem,calc((100svh-15.625rem)*0.8)))]">
          <TiltCard>
            <PortraitStage photo={felipe} alt={t('about.photoAlt')}>
              <LowerThird overPhoto name="Felipe Guerra" detail={`${t('about.role')} · War Editor`} />
            </PortraitStage>
          </TiltCard>
        </div>

        <div className="lg:max-w-158 lg:self-center">
          <p className="text-lead text-balance text-text">{t('about.lead')}</p>
          <p className="mt-4 text-body text-pretty text-text/80">
            {t('about.bodyStart')}
            <span className="text-accent">{t('about.bodyHighlight')}</span>
            {t('about.bodyEnd')}
          </p>
          <ul aria-label={t('about.toolsLabel')} className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {TOOLS.map((tool) => (
              <li key={tool.name} className="group flex min-h-26 flex-col items-center justify-center gap-3 border border-primary px-2 py-4 text-center text-label text-primary hover:border-accent hover:text-accent">
                <ToolIcon logo={tool.logo} icon={tool.icon} />
                {tool.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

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
    <section id="about" aria-labelledby="about-title" className="container-page pt-24 md:pt-40">
      <ChapterTitle
        number={4}
        id="about-title"
        eyebrow={t('sections.about.eyebrow')}
        title={t('sections.about.title')}
      />

      <div className="mt-8 grid gap-8 md:mt-18 lg:grid-cols-12 lg:gap-6">
        <div className="w-full max-w-lg lg:col-span-5 lg:max-w-none">
          <TiltCard>
            <PortraitStage photo={felipe} alt={t('about.photoAlt')}>
              <LowerThird overPhoto name="Felipe Guerra" detail={`${t('about.role')} · War Editor`} />
            </PortraitStage>
          </TiltCard>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:self-center">
          <p className="text-lead text-balance text-text">{t('about.lead')}</p>
          <p className="mt-4 text-body text-pretty text-text/80">
            {t('about.bodyStart')}
            <span className="text-accent">{t('about.bodyHighlight')}</span>
            {t('about.bodyEnd')}
          </p>
          <ul aria-label={t('about.toolsLabel')} className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {TOOLS.map((tool) => (
              <li key={tool.name} className="group flex min-h-26 flex-col items-center justify-center gap-3 border border-primary/60 px-2 py-4 text-center text-label text-primary hover:border-accent hover:text-accent">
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

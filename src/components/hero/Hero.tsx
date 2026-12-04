import { useState } from 'react'
import { m, type Variants } from 'motion/react'
import { Nav } from '@/components/layout/Nav'
import { HeroHook } from '@/components/hero/HeroHook'
import { useFontReady } from '@/hooks/useFontReady'
import { cn } from '@/lib/utils'
import { useTranslation } from '@/i18n/useTranslation'
import { VideoCard } from '@/components/video/VideoCard'
import { SHOWREEL } from '@/data/videos'

// Entrada do CTA: quick ease-out, suave (sem steps). Com reduced motion, o y é ignorado.
const cta: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut', delay: 0.3 } },
}

export function Hero() {
  const fontReady = useFontReady('400 72px "Jersey 25"')
  const [hookDone, setHookDone] = useState(false)
  const { t } = useTranslation()

  return (
    <section className="container-page flex min-h-svh flex-col pb-[calc(6.75rem+env(safe-area-inset-bottom))] lg:pt-24 lg:pb-10">
     
      <Nav />                                                                   

      <div className="flex flex-1 flex-col gap-12 pt-9 md:pt-12 xl:flex-row xl:items-center xl:justify-between xl:gap-20 xl:pt-0">
        {/* Texto: passo 3 */}
        <div className={cn('flex w-full min-w-0 flex-col xl:w-160 items-start', !fontReady && 'invisible')}>
          <p className="mb-10 text-label text-text">
            <span className="sm:hidden">{t('hero.eyebrowShort')}</span>
            <span className="hidden sm:inline">{t('hero.eyebrow')}</span>
          </p>
          <HeroHook play={fontReady} onComplete={() => setHookDone(true)} />

          <m.p
            className="mt-6 max-w-140 text-body xl:mt-8 xl:max-w-135 text-text"
            initial={{ opacity: 0 }}
            animate={{ opacity: fontReady ? 1 : 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            {t('hero.support')}
          </m.p>

          <m.a
            href="#contact"
            className="mt-8 hidden h-14 items-center lg:inline-flex xl:mt-12 px-16 bg-accent text-label text-bg lift-pixel"
            variants={cta}
            initial="hidden"
            animate={hookDone ? 'visible' : 'hidden'}
          >
            {t('hero.cta')}
          </m.a>
        </div>

        {/* Vídeo: passo 4 */}
        <VideoCard
          video={SHOWREEL}
          number={0}
          title={t(SHOWREEL.titleKey)}
          label={t('video.showreel')}
          priority
          play={fontReady}
          className="min-w-0 xl:w-140"
        />
      </div>
    </section>
  )
} 
import { ChapterTitle } from '@/components/chapter/ChapterTitle'
import { VideoCard } from '@/components/video/VideoCard'
import { videos, type Video, type VideoCategory } from '@/data/videos'
import type { TranslationKey } from '@/i18n/types'
import { useTranslation } from '@/i18n/useTranslation'
import { cn } from '@/lib/utils'

// D18: no máximo 3 vídeos 16:9 por seção (curadoria; a grade tem 3 colunas)
const MAX_LANDSCAPE = 3

// Rótulo de cada categoria: o mesmo no eyebrow do capítulo e na faixa dos cards
const categoryLabel: Record<VideoCategory, TranslationKey> = {
  'talking-head': 'video.category.talkingHead',
  motion: 'video.category.motion',
}

type VideoSectionProps = {
  id: string // âncora da Nav (ex.: "work")
  number: number // número do capítulo
  category: VideoCategory
  titleKey: TranslationKey
  source?: readonly Video[] // padrão: a lista real; nos testes, uma lista própria
  className?: string
}

export function VideoSection({ id, number, category, titleKey, source = videos, className }: VideoSectionProps) {
  const { t } = useTranslation()
  const label = t(categoryLabel[category])
  const titleId = `${id}-title`

  const own = source.filter((video) => video.category === category)
  const landscape = own.filter((video) => video.format === 'landscape').slice(0, MAX_LANDSCAPE)
  const portrait = own.filter((video) => video.format === 'portrait')

  return (
    <section id={id} aria-labelledby={titleId} className={cn('container-page pt-24 md:pt-40', className)}>
      <ChapterTitle id={titleId} number={number} eyebrow={label} title={t(titleKey)} />

      {landscape.length > 0 && (
        <ul className="mt-4 grid grid-cols-1 gap-4 md:mt-18 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {landscape.map((video, i) => (
            <li key={video.id}>
              <VideoCard video={video} number={i + 1} title={t(video.titleKey)} label={label} />
            </li>
          ))}
        </ul>
      )}

      {portrait.length > 0 && (
        // Mobile: scroll horizontal vazando até a borda da tela. A partir de md: grade de 4/5 colunas.
        <ul className="-mx-6 mt-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 py-2 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-5">
          {portrait.map((video, i) => (
            <li key={video.id} className="w-40 shrink-0 snap-start md:w-auto">
              <VideoCard
                video={video}
                number={landscape.length + i + 1}
                title={t(video.titleKey)}
                label={label}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

import type { CSSProperties } from 'react'
import { ChapterTitle } from '@/components/chapter/ChapterTitle'
import { VideoCard } from '@/components/video/VideoCard'
import { useReveal } from '@/hooks/useReveal'
import { videos, type Video, type VideoCategory } from '@/data/videos'
import type { TranslationKey } from '@/i18n/types'
import { useTranslation } from '@/i18n/useTranslation'
import { cn } from '@/lib/utils'

// D21: cada seção mostra 1 vertical + 3 horizontais (curadoria)
const MAX_PORTRAIT = 1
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
  const { listRef, delayOf } = useReveal<HTMLUListElement>()

  const own = source.filter((video) => video.category === category)
  const portrait = own.filter((video) => video.format === 'portrait').slice(0, MAX_PORTRAIT)
  const landscape = own.filter((video) => video.format === 'landscape').slice(0, MAX_LANDSCAPE)
  // Ordem única (D21): o vertical é o 01. A ordem do DOM é a visual, a do teclado e a do leitor de tela
  const ordered = [...portrait, ...landscape]
  // O primeiro horizontal ganha destaque no desktop, ao lado do vertical
  const featured = portrait.length > 0 ? landscape[0] : undefined

  return (
    // lg: a âncora rola 80px a mais, para o título e a grade começarem logo abaixo do header
    <section id={id} aria-labelledby={titleId} className={cn('container-page pt-24 md:pt-40 lg:-scroll-mt-20', className)}>
      <div className="section-fit">
        <ChapterTitle id={titleId} number={number} eyebrow={label} title={t(titleKey)} fit />

        {ordered.length > 0 && (
          // Mobile: 1 coluna. md: vertical + 3 empilhados. lg: 3 colunas, vertical ocupando 2 linhas.
          <ul ref={listRef} className="mt-4 grid grid-cols-1 gap-4 md:mx-auto md:mt-18 lg:mt-8 md:max-w-172 md:grid-cols-2 lg:max-w-none lg:grid-cols-3 lg:gap-6">
            {ordered.map((video, i) => {
              const isPortrait = video.format === 'portrait'
              const delay = delayOf(i) // undefined: ainda não apareceu na tela
              return (
                <li
                  key={video.id}
                  // Nas seções a subida é maior (32px) que a do topo (16px)
                  style={{ '--entrada-y': '32px', animationDelay: delay ? `${delay}ms` : undefined } as CSSProperties}
                  className={cn(
                    // Antes de aparecer não recebe clique; se o teclado chegar nele, aparece na hora
                    delay === undefined
                      ? 'motion-safe:pointer-events-none motion-safe:opacity-0 motion-safe:focus-within:pointer-events-auto motion-safe:focus-within:opacity-100'
                      : 'motion-safe:animate-entrada',
                    isPortrait && 'mx-auto w-full max-w-65 md:max-w-none md:row-span-3 lg:row-span-2',
                    video === featured && 'lg:col-span-2',
                  )}
                >
                  <VideoCard
                    video={video}
                    number={i + 1}
                    title={t(video.titleKey)}
                    label={label}
                    // A partir de md o vertical segue a altura da coluna ao lado (as bases se alinham)
                    className={cn(isPortrait && 'md:aspect-auto md:h-full')}
                  />
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

import { useCallback, useState } from 'react'
import { getThumbnail, type Video } from '@/data/videos'
import { VideoModal } from '@/components/video/VideoModal'
import { useTranslation } from '@/i18n/useTranslation'
import { cn } from '@/lib/utils'

type ImageStatus = 'loading' | 'loaded' | 'error'

type VideoCardProps = {
  video: Pick<Video, 'id' | 'format' | 'thumbnail'> // serve para os vídeos e para o SHOWREEL
  number: number // posição na seção (D13); 0 no showreel
  title: string // já traduzido
  label: string // categoria ou SHOWREEL, já traduzido
  priority?: boolean // só o Hero: imagem da primeira tela
  className?: string
}

export function VideoCard({ video, number, title, label, priority = false, className }: VideoCardProps) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<ImageStatus>('loading')
  const isPortrait = video.format === 'portrait'
  const index = String(number).padStart(2, '0')

  // Imagem do cache pode terminar de carregar antes do React ligar o onLoad
  const checkCached = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setStatus('loaded')
  }, [])

  return (
    <VideoModal
      videoId={video.id}
      title={title}
      meta={label}
      aspect={video.format}
      trigger={
        <button
          type="button"
          aria-label={`${t('video.watchLabel')}: ${title}`}
          className={cn(
            'group relative block w-full cursor-pointer overflow-hidden bg-surface text-left',
            isPortrait ? 'aspect-[9/16]' : 'aspect-video',
            className,
          )}
        >
          {/* Cartela (D17): mesma no carregando e no falhou; só o carregando pisca */}
          {status !== 'loaded' && (
            <span aria-hidden="true" className="absolute inset-x-0 top-0 bottom-13 flex items-center justify-center">
              <span
                className={cn(
                  'font-display leading-none text-primary opacity-12',
                  isPortrait ? 'text-[5rem]' : 'text-[7.5rem]',
                  status === 'loading' && 'motion-safe:animate-cartela',
                )}
              >
                {index}
              </span>
            </span>
          )}

          <img
            ref={checkCached}
            src={getThumbnail(video)}
            alt=""
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            className={cn('absolute inset-0 size-full object-cover', status !== 'loaded' && 'opacity-0')}
          />

          {/* Faixa (lower third): 2px para dentro, cresce para cima no hover/foco */}
          <span
            className={cn(
              'absolute inset-x-0.5 bottom-0.5 flex h-13 items-start bg-bg/92 px-3 pt-2.5',
              'transition-[height] duration-200 ease-[steps(4)] motion-reduce:transition-none',
              'group-hover:h-16 group-focus-visible:h-16',
              isPortrait && 'max-md:px-2.5',
            )}
          >
            <span className={cn('w-7.5 shrink-0 text-index text-primary/40', isPortrait && 'max-md:text-index-sm')}>
              {index}
            </span>
            <span className={cn('ml-3 flex min-w-0 flex-col', isPortrait && 'max-md:ml-0')}>
              <span className="truncate text-caption text-text">{title}</span>
              <span className="truncate text-label text-primary group-hover:hidden group-focus-visible:hidden">{label}</span>
              <span className="hidden truncate text-label text-accent group-hover:block group-focus-visible:block">
                {t('video.watch')}
              </span>
            </span>
          </span>

          {/* Moldura por cima de tudo: 1px, 2px no hover/foco, sem empurrar o layout */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 ring-1 ring-primary ring-inset group-hover:ring-2 group-focus-visible:ring-2"
          />
        </button>
      }
    />
  )
}

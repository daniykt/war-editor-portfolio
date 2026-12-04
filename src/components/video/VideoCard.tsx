import { useCallback, useEffect, useState } from 'react'
import { getThumbnails, type Video } from '@/data/videos'
import { VideoModal } from '@/components/video/VideoModal'
import { useTranslation } from '@/i18n/useTranslation'
import { cn } from '@/lib/utils'

type ImageStatus = 'loading' | 'loaded' | 'error'

// O YouTube responde a uma capa que não existe com um quadro cinza de 120x90
const PLACEHOLDER_WIDTH = 120

// No topo a capa é local e chega rápido: o aviso de espera só entra se ela demorar
const WAIT_DELAY_MS = 600

type VideoCardProps = {
  video: Pick<Video, 'id' | 'format' | 'thumbnail'> // serve para os vídeos e para o SHOWREEL
  number: number // posição na seção (D13); 0 no showreel
  title: string // já traduzido
  label: string // categoria ou SHOWREEL, já traduzido
  priority?: boolean // só o Hero: imagem da primeira tela
  play?: boolean // só o Hero: libera a entrada junto com o gancho
  className?: string
}

export function VideoCard({ video, number, title, label, priority = false, play = true, className }: VideoCardProps) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<ImageStatus>('loading')
  const [sourceIndex, setSourceIndex] = useState(0)
  const [delayOver, setDelayOver] = useState(false)
  const sources = getThumbnails(video)
  const hasFallback = sourceIndex < sources.length - 1
  const isPortrait = video.format === 'portrait'
  const index = String(number).padStart(2, '0')
  const showCartela = status === 'error' || (status === 'loading' && !priority)
  const showWait = status === 'loading' && priority && delayOver
  // O card do topo espera a capa para entrar; se ela demorar, entra com os três pixels
  const entered = play && (status !== 'loading' || delayOver)

  useEffect(() => {
    if (!priority) return
    const timer = setTimeout(() => setDelayOver(true), WAIT_DELAY_MS)
    return () => clearTimeout(timer)
  }, [priority])

  // Carregou: se veio o quadro cinza e ainda há outra capa, tenta a próxima
  const settle = useCallback(
    (img: HTMLImageElement) => {
      if (hasFallback && img.naturalWidth === PLACEHOLDER_WIDTH) setSourceIndex(sourceIndex + 1)
      else setStatus('loaded')
    },
    [hasFallback, sourceIndex],
  )

  const handleError = () => {
    if (hasFallback) setSourceIndex(sourceIndex + 1)
    else setStatus('error')
  }

  // Imagem do cache pode terminar de carregar antes do React ligar o onLoad
  const checkCached = useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth > 0) settle(img)
    },
    [settle],
  )

  return (
    <VideoModal
      videoId={video.id}
      title={title}
      meta={label}
      aspect={video.format}
      cover={status === 'loaded' ? sources[sourceIndex] : undefined}
      trigger={
        <button
          type="button"
          data-sound="video"
          // Texto visível inteiro e na mesma ordem (WCAG 2.5.3); fixo porque a categoria vira "WATCH ▶" no hover/foco
          aria-label={`${index} ${title} ${label}. ${t('video.watchLabel')}`}
          className={cn(
            'group block w-full cursor-pointer bg-surface text-left lift-pixel',
            isPortrait ? 'aspect-[9/16]' : 'aspect-video',
            // Entrada do topo: sobe em saltos, como as palavras do gancho
            priority && !entered && 'motion-safe:opacity-0',
            priority && entered && status !== 'error' && 'motion-safe:animate-entrada',
            className,
          )}
        >
          {/* Cartela (D17): mesma no carregando e no falhou; só o carregando pisca */}
          {showCartela && (
            <span aria-hidden="true" className="absolute inset-x-0 top-0 bottom-13 flex items-center justify-center overflow-hidden [container-type:size]">
              <span
                className={cn(
                  'font-display text-primary opacity-12',
                  isPortrait ? 'text-[5rem]/none' : 'text-[length:min(7.5rem,100cqh)]/none', // encolhe nos cards baixos
                  status === 'loading' && 'motion-safe:animate-cartela',
                )}
              >
                {index}
              </span>
            </span>
          )}

          {/* Topo com a capa demorando: três pixels no lugar da cartela */}
          {showWait && (
            <span
              aria-hidden="true"
              data-testid="pixel-wait"
              className="absolute inset-x-0 top-0 bottom-13 flex items-center justify-center gap-2"
            >
              {['[animation-delay:0ms]', '[animation-delay:150ms]', '[animation-delay:300ms]'].map((delay) => (
                <span key={delay} className={cn('size-2.5 bg-primary opacity-30 motion-safe:animate-espera', delay)} />
              ))}
            </span>
          )}

          <img
            key={sources[sourceIndex]} // elemento novo a cada capa tentada
            ref={checkCached}
            src={sources[sourceIndex]}
            alt=""
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            onLoad={(event) => settle(event.currentTarget)}
            onError={handleError}
            className={cn(
              'absolute inset-0 size-full object-cover',
              status !== 'loaded' && 'opacity-0',
              // Capa que chega depois do card já na tela também aparece em saltos
              priority && delayOver && 'motion-safe:transition-opacity motion-safe:duration-800 motion-safe:ease-[steps(4,jump-start)]',
              // Com o modal aberto, a capa "sai" do card junto com o quadro (D24)
              'group-data-popup-open:invisible',
            )}
          />

          {/* Faixa (lower third): 2px para dentro, cresce para cima no hover/foco */}
          <span
            className={cn(
              'absolute inset-x-0.5 bottom-0.5 flex h-13 items-start bg-bg/92 px-3 pt-2.5',
              'transition-[height] duration-200 ease-[steps(4)] motion-reduce:transition-none',
              'group-hover:h-16 group-focus-visible:h-16',
            )}
          >
            {/* Os {' '} separam os textos no DOM (o axe junta spans sem espaço); em flex não aparecem */}
            <span className="w-7.5 shrink-0 text-index text-primary/40">{index}</span>{' '}
            <span className="ml-3 flex min-w-0 flex-col">
              <span className="truncate text-caption text-text">{title}</span>{' '}
              <span className="truncate text-label text-primary group-hover:hidden group-focus-visible:hidden">{label}</span>{' '}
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

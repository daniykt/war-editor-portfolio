import { useCallback, useRef, useState, type ReactElement } from 'react'
import { XIcon } from 'lucide-react'
import type { VideoFormat } from '@/data/videos'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { animateClose, animateOpen, chooseMotion, type FrameMotion } from '@/components/video/modalFlip'
import { useTranslation } from '@/i18n/useTranslation'
import { cn } from '@/lib/utils'

type VideoModalProps = {
  videoId: string
  title: string
  meta?: string
  aspect?: VideoFormat
  cover?: string // capa já carregada no card: fica por baixo até o player entrar
  trigger: ReactElement
}

export function VideoModal({ videoId, title, meta, aspect = 'landscape', cover, trigger }: VideoModalProps) {
  const { t, language } = useTranslation()
  const src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&hl=${language}`
  const landscape = aspect === 'landscape'

  const [open, setOpen] = useState(false)
  // Player e legenda só entram depois do movimento (o áudio do autoplay não toca antes da imagem)
  const [ready, setReady] = useState(false)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const frameRef = useRef<HTMLDivElement | null>(null)
  const origin = useRef<DOMRect | null>(null)
  const motion = useRef<FrameMotion>('none')
  const animation = useRef<Animation | null>(null)
  const actionsRef = useRef<{ unmount: () => void; close: () => void } | null>(null)

  // Callback ref estável (useCallback): com função nova a cada render o React chamaria o ref de novo
  // e o movimento tocaria outra vez quando o player entra. Roda antes da primeira pintura.
  const attachFrame = useCallback(
    (node: HTMLDivElement | null) => {
      frameRef.current = node
      if (!node) return
      motion.current = chooseMotion(origin.current, landscape)
      const running = animateOpen(node, origin.current, motion.current)
      animation.current = running
      if (!running) {
        setReady(true)
        return
      }
      running.finished.then(() => setReady(true)).catch(() => {}) // cancelada (fechou no meio): ignora
    },
    [landscape],
  )

  return (
    <Dialog
      open={open}
      actionsRef={actionsRef}
      onOpenChange={(next, details) => {
        if (next) {
          origin.current = triggerRef.current?.getBoundingClientRect() ?? null
        } else if (frameRef.current) {
          animation.current?.cancel()
          setReady(false) // o player sai na hora: o áudio para junto com o clique
          const closing = animateClose(frameRef.current, origin.current, motion.current)
          if (closing) {
            details.preventUnmountOnClose()
            closing.finished.then(() => actionsRef.current?.unmount()).catch(() => actionsRef.current?.unmount())
          }
        }
        setOpen(next)
      }}
    >
      <DialogTrigger render={trigger} ref={triggerRef} />
      <DialogContent
        showCloseButton={false}
        className={cn(
          'gap-0 border-0 bg-transparent p-0 sm:max-w-none',
          // O movimento é do quadro da capa: o popup em si não anima
          'data-open:animate-none data-closed:animate-none',
          // A largura também é limitada pela altura: 8rem guardam o Fechar, o título e a legenda
          landscape
            ? 'w-[min(calc(100%-2rem),65rem,calc((100svh-8rem)*16/9))]'
            : 'w-[min(calc(100%-2rem),calc(min(75svh,100svh-8rem)*9/16))]',
        )}
      >
        <DialogClose
          className={cn(
            'mb-2 flex h-11 items-center gap-2 justify-self-end text-label text-primary opacity-0',
            ready && 'opacity-100 transition-opacity duration-150 ease-[steps(4)] motion-reduce:transition-none',
          )}
        >
          {t('modal.close')}
          <XIcon aria-hidden="true" className="size-4" />
        </DialogClose>

        <div
          ref={attachFrame}
          className={cn('relative border-2 border-primary bg-bg', landscape ? 'aspect-video' : 'aspect-[9/16]')}
          style={{ transformOrigin: 'top left' }}
          data-cursor="native" // cursor da mão (#65): o iframe não avisa a página quando o mouse entra; a borda avisa
        >
          {cover && <img src={cover} alt="" className="absolute inset-0 size-full object-cover" />}
          {ready && (
            <iframe
              src={src}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 size-full"
            />
          )}
        </div>

        <div className={cn('opacity-0', ready && 'opacity-100 transition-opacity duration-150 ease-[steps(4)] motion-reduce:transition-none')}>
          <DialogTitle className="mt-4 text-caption text-text">{title}</DialogTitle>
          {meta && <DialogDescription className="mt-1 text-label text-primary">{meta}</DialogDescription>}
        </div>
      </DialogContent>
    </Dialog>
  )
}

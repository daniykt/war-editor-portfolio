import { m, useReducedMotion, type Variants } from 'motion/react'
import { stopMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type LowerThirdProps = {
  name: string
  detail: string // canal (depoimento) ou função (About)
  photo?: string // endereço da imagem (depoimentos)
  stat?: { value: string; unit: string } // ex.: 1.2M + inscritos
  overPhoto?: boolean // About: degradê atrás e número maior
  className?: string
}

// D11: a linha cresce da esquerda; depois entram nome e número
const line: Variants = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: { duration: 0.3, ease: stopMotion } },
}

const content: Variants = {
  hidden: {},
  visible: { transition: { delayChildren: 0.3, staggerChildren: 0.1 } },
}

const piece: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: stopMotion } },
}

export function LowerThird({ name, detail, photo, stat, overPhoto = false, className }: LowerThirdProps) {
  const reduceMotion = useReducedMotion()

  return (
    <m.div
      className={cn(overPhoto && 'bg-linear-to-b from-bg/0 to-bg/85 px-4 pt-22 pb-4 md:px-6', className)}
      initial={reduceMotion ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.6 }}
    >
      <m.span aria-hidden="true" variants={line} style={{ originX: 0 }} className="block h-0.5 bg-primary" />

      <m.div variants={content} className="flex items-start justify-between gap-4 pt-4.5">
        <m.div variants={piece} className="flex min-w-0 items-start gap-3">
          {photo && (
            <img
              src={photo}
              alt=""
              width={48}
              height={48}
              loading="lazy"
              decoding="async"
              className="size-12 shrink-0 border border-primary object-cover"
            />
          )}
          <div className="min-w-0">
            <p className="text-subtitle text-text">{name}</p>
            <p className="mt-0.5 text-label text-primary">{detail}</p>
          </div>
        </m.div>

        {stat && (
          <m.p variants={piece} className="-mt-2 shrink-0 text-right text-primary">
            <span className="sr-only">{`${stat.value} ${stat.unit}`}</span>
            <span
              aria-hidden="true"
              className={cn('block font-display text-[3rem]/none', overPhoto && 'md:text-[3.5rem]/none')}
            >
              {stat.value}
            </span>
            <span aria-hidden="true" className="mt-1.5 block text-label">
              {stat.unit}
            </span>
          </m.p>
        )}
      </m.div>
    </m.div>
  )
}

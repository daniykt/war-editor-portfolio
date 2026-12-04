import { useId, useState } from 'react'
import { m, useReducedMotion, type Variants } from 'motion/react'
import { stopMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type ChapterTitleProps = {
  number?: number // 1 → "01". Sem número: variante do Contact
  eyebrow: string
  title: string
  id?: string // id do <h2>, para a <section aria-labelledby> (#10)
  className?: string
  fit?: boolean // seções enquadradas (vídeos e Sobre): no desktop o título acompanha a altura da tela
}

// Ordem da D9: número → eyebrow → título
const sequence: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
}

// Cada peça entra em steps(4), como o gancho do Hero
const piece: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: stopMotion } },
}

// Título palavra a palavra (stagger 0.05 da D9)
const words: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
}

export function ChapterTitle({ number, eyebrow, title, id, className, fit = false }: ChapterTitleProps) {
  const autoId = useId()
  const headingId = id ?? autoId
  // O MotionConfig só tira o "y": aqui a entrada some inteira (D9)
  const reduceMotion = useReducedMotion()
  // Estado próprio em vez de whileInView: palavras criadas depois (troca de idioma) já nascem visíveis
  const [seen, setSeen] = useState(false)

  return (
    <m.div
      className={cn('flex flex-col gap-2 md:flex-row md:items-start', className)}
      variants={sequence}
      initial={reduceMotion || seen ? false : 'hidden'}
      animate={reduceMotion || seen ? 'visible' : 'hidden'}
      onViewportEnter={() => setSeen(true)}
      viewport={{ once: true, amount: 0.6 }}
    >
      {number !== undefined && (
        <m.span
          aria-hidden="true"
          variants={piece}
          className={cn('text-chapter text-primary/40 md:w-45 md:shrink-0', fit && 'lg:w-[1.25em] lg:text-[clamp(4.5rem,11svh,9rem)]')}
        >
          {String(number).padStart(2, '0')}
        </m.span>
      )}

      <div className={cn('flex flex-col gap-3 md:gap-4', number !== undefined && 'md:pt-4', fit && 'lg:gap-2 lg:pt-2')}>
        <m.p variants={piece} className="text-label text-accent">
          {eyebrow}
        </m.p>

        <h2 id={headingId} className={cn('text-headline text-balance text-primary', fit && 'lg:text-[clamp(2rem,4.4svh,3rem)]')}>
          <span className="sr-only">{title}</span>
          <m.span aria-hidden="true" variants={words}>
            {title.split(' ').map((word, i) => (
              <m.span key={i} variants={piece} className="mr-[0.25em] inline-block">
                {word}
              </m.span>
            ))}
          </m.span>
        </h2>
      </div>
    </m.div>
  )
}

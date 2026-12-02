import { useRef, type CSSProperties } from 'react'
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { quantize } from '@/components/strip/poses'
import { useTranslation } from '@/i18n/useTranslation'

const COPIES = 5 // largura de cada linha ≥ tela + deslocamento

// Deslocamento total D = max(40vw, 240px); --q (0 a 1) vem da rolagem. Só transform, nada medido em JS.
const toLeft: CSSProperties = { transform: 'translate3d(calc(var(--d) * var(--q, 0) * -1), 0, 0)' }
const toRight: CSSProperties = { transform: 'translate3d(calc(var(--d) * var(--q, 0)), 0, 0)' }

export function ScrollStrip() {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)

  // 0 = faixa entrando por baixo da tela; 1 = saindo por cima
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const q = useTransform(scrollYProgress, quantize)

  const text = t('strip.text')
  const copies = Array.from({ length: COPIES }, (_, i) => (
    <span key={i} className="pr-[.28em]">
      {text} ·
    </span>
  ))

  return (
    <div ref={ref} className="mt-24 overflow-x-clip border-y border-primary/20 py-16 md:mt-40 md:py-24">
      <p className="sr-only">{t('strip.label')}</p>

      {reduceMotion ? (
        // Movimento reduzido: parada, o texto uma vez, quebrando linha
        <p aria-hidden="true" className="container-page text-display text-primary uppercase">
          {text}
        </p>
      ) : (
        <m.div
          aria-hidden="true"
          style={{ '--q': q } as unknown as CSSProperties}
          className="text-display whitespace-nowrap uppercase [--d:max(40vw,240px)]"
        >
          <div className="flex w-max text-primary" style={toLeft}>
            {copies}
          </div>
          {/* justify-end: a linha transborda pela esquerda e começa alinhada à direita */}
          <div className="flex justify-end">
            <div
              className="flex w-max shrink-0 text-transparent [-webkit-text-stroke:1.5px_var(--color-primary)]"
              style={toRight}
            >
              {copies}
            </div>
          </div>
        </m.div>
      )}
    </div>
  )
}

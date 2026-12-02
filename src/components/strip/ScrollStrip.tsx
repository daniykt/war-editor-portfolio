import { useEffect, useRef, type CSSProperties } from 'react'
import { useReducedMotion } from 'motion/react'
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

  // Grava --q direto no elemento: sem estado do React, sem re-render
  useEffect(() => {
    const el = ref.current
    if (!el || reduceMotion) return

    let frame = 0
    const update = () => {
      frame = 0
      const rect = el.getBoundingClientRect()
      // 0 = faixa entrando por baixo da tela; 1 = saindo por cima
      const progress = (innerHeight - rect.top) / (innerHeight + rect.height)
      el.style.setProperty('--q', String(quantize(Math.min(1, Math.max(0, progress)))))
    }
    // No máximo um cálculo por quadro
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    return () => {
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [reduceMotion])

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
        <div
          aria-hidden="true"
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
        </div>
      )}
    </div>
  )
}

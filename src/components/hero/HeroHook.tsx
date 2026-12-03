import { useState } from 'react'
import { m, type Variants } from 'motion/react'
import { useTranslation } from '@/i18n/useTranslation'
import { stopMotion } from '@/lib/motion'

const container: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
}

const word: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: stopMotion } },
}

const highlight: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: [16, 0, -8, 0],
    color: 'var(--color-accent)',
    transition: {
      duration: 1,
      times: [0, 0.4, 0.7, 1],
      ease: stopMotion,
      opacity: { duration: 0.4, ease: stopMotion },
      color: { delay: 0.7, duration: 0 },
    },
  },
}

type HeroHookProps = {
  play: boolean
  onComplete?: () => void
}

export function HeroHook({ play, onComplete }: HeroHookProps) {
  const { t, language } = useTranslation()
  const [played, setPlayed] = useState(false)

  const hook = t('hero.hook')
  const words = hook.split(' ')
  const highlightWord = t('hero.hookHighlight')

  return (
    <m.h1
      key={language}
      aria-label={hook}
      className="text-display text-primary"
      variants={container}
      initial={played ? false : 'hidden'}
      animate={play ? 'visible' : 'hidden'}
      onAnimationComplete={(definition) => {
        // Dispara para qualquer variant; só interessa o fim da entrada
        if (definition === 'visible') {
          setPlayed(true)
          onComplete?.()
        }
      }}
    >
      {words.map((w, i) => (
        <m.span
          key={i}
          aria-hidden="true"
          variants={w === highlightWord ? highlight : word}
          className="mr-[0.25em] inline-block"
        >
          {w}
        </m.span>
      ))}
    </m.h1>
  )
}
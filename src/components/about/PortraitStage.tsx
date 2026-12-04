import { useState, type ReactNode } from 'react'
import { m, useReducedMotion, type Variants } from 'motion/react'
import { HANDS } from '@/data/hands'
import { stopMotion } from '@/lib/motion'

type PortraitStageProps = {
  photo: string
  alt: string
  children?: ReactNode // o que fica sobre a base da foto (LowerThird)
}

// Medidas em unidades do viewBox (400×500 = 4:5)
const CENTER = { x: 200, y: 235 }
const DISC_RADIUS = 128
const ARC_RADIUS = 165
const HAND_SCALE = 0.82 // unidades do viewBox por pixel do sprite
const HAND_REACH = 14 // quanto cada mão anda, do disco até o arco, em unidades do viewBox

// Mãos entram uma de cada vez, na ordem do fluxo de edição
const row: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
}

// Cada mão sai do disco, na direção do próprio ângulo, e para no arco, em steps(4)
const handIn: Variants = {
  hidden: (angle: number) => {
    const radians = (angle * Math.PI) / 180
    return { opacity: 0, x: -HAND_REACH * Math.cos(radians), y: HAND_REACH * Math.sin(radians) }
  },
  visible: { opacity: 1, x: 0, y: 0, transition: { duration: 0.4, ease: stopMotion } },
}

// Ponto sobre o arco; no SVG o y cresce para baixo
function onArc(angle: number) {
  const radians = (angle * Math.PI) / 180
  return {
    x: CENTER.x + ARC_RADIUS * Math.cos(radians),
    y: CENTER.y - ARC_RADIUS * Math.sin(radians),
  }
}

export function PortraitStage({ photo, alt, children }: PortraitStageProps) {
  // O MotionConfig só tira o "y": aqui as mãos já nascem no lugar (sem fade) com movimento reduzido
  const reduceMotion = useReducedMotion()
  // Toca uma vez: depois de visto, o estado fica
  const [seen, setSeen] = useState(false)

  return (
    <m.div
      className="relative aspect-4/5 w-full overflow-hidden bg-surface"
      initial={reduceMotion || seen ? false : 'hidden'}
      animate={reduceMotion || seen ? 'visible' : 'hidden'}
      onViewportEnter={() => setSeen(true)}
      viewport={{ once: true, amount: 0.65 }} // as mãos saem com o retrato já à vista
    >
      <svg viewBox="0 0 400 500" aria-hidden="true" className="absolute inset-0 size-full">
        <circle cx={CENTER.x} cy={CENTER.y} r={DISC_RADIUS} className="fill-primary" />
        <circle
          cx={CENTER.x}
          cy={CENTER.y}
          r={ARC_RADIUS}
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          className="fill-none stroke-primary"
        />
        <m.g variants={row}>
          {HANDS.map((hand) => {
            const { x, y } = onArc(hand.angle)
            const width = hand.width * HAND_SCALE
            const height = hand.height * HAND_SCALE
            return (
              // O movimento vai no <g>: o <image> já usa x e y como posição
              <m.g key={hand.id} variants={handIn} custom={hand.angle}>
                <image
                  data-hand={hand.id}
                  href={hand.src}
                  x={x - width / 2}
                  y={y - height / 2}
                  width={width}
                  height={height}
                  style={{ imageRendering: 'pixelated' }}
                />
              </m.g>
            )
          })}
        </m.g>
      </svg>

      <img
        src={photo}
        alt={alt}
        width={928}
        height={1152}
        loading="lazy"
        decoding="async"
        className="absolute bottom-0 left-[6.8%] w-[86%]"
      />

      <div className="absolute inset-x-0 bottom-0">{children}</div>
    </m.div>
  )
}

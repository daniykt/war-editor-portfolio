import type { ReactNode } from 'react'
import { HANDS } from '@/data/hands'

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

// Ponto sobre o arco; no SVG o y cresce para baixo
function onArc(angle: number) {
  const radians = (angle * Math.PI) / 180
  return {
    x: CENTER.x + ARC_RADIUS * Math.cos(radians),
    y: CENTER.y - ARC_RADIUS * Math.sin(radians),
  }
}

export function PortraitStage({ photo, alt, children }: PortraitStageProps) {
  return (
    <div className="relative aspect-4/5 w-full overflow-hidden bg-surface">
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
        {HANDS.map((hand) => {
          const { x, y } = onArc(hand.angle)
          const width = hand.width * HAND_SCALE
          const height = hand.height * HAND_SCALE
          return (
            <image
              key={hand.id}
              data-hand={hand.id}
              href={hand.src}
              x={x - width / 2}
              y={y - height / 2}
              width={width}
              height={height}
              style={{ imageRendering: 'pixelated' }}
            />
          )
        })}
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
    </div>
  )
}

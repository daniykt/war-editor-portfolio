import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useReducedMotion } from 'motion/react'
import ok from '@/assets/hands/ok.png?no-inline'
import pointUp from '@/assets/hands/point-up.png?no-inline'
import punch from '@/assets/hands/punch.png?no-inline'
import thumbsUp from '@/assets/hands/thumbs-up.png?no-inline'
import {
  CURSOR_OK_EVENT,
  FINE_POINTER_QUERY,
  OK_MS,
  PUNCH_MS,
  SETTLE_MS,
  SPRITES,
  nextFace,
  nextVelocity,
  poseFor,
  tiltDegrees,
  tiltLevel,
  zoneOf,
  type Face,
  type Zone,
} from '@/components/cursor/cursorRules'
import { cn } from '@/lib/utils'

const SRC = { point: pointUp, punch, thumb: thumbsUp, ok }

// Classe no <html> que esconde o cursor do sistema (regras em index.css)
const ROOT_CLASS = 'hand-cursor'

function useFinePointer() {
  const [fine, setFine] = useState(() => !!window.matchMedia?.(FINE_POINTER_QUERY).matches)
  useEffect(() => {
    const query = window.matchMedia?.(FINE_POINTER_QUERY)
    if (!query?.addEventListener) return
    const onChange = () => setFine(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return fine
}

export function HandCursor() {
  const fine = useFinePointer()
  return fine ? <Hand /> : null
}

// Posição por ref + um requestAnimationFrame; estado do React só quando muda a pose ou a zona
function Hand() {
  const reduceMotion = !!useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false) // depois do 1º movimento de mouse
  const [outside, setOutside] = useState(false) // mouse fora da janela
  const [zone, setZone] = useState<Zone>('normal')
  const [punchFace, setPunchFace] = useState<Face | null>(null) // soco em andamento
  const [okShown, setOkShown] = useState(false) // OK depois de copiar

  // OK por OK_MS a cada cópia; outra cópia no meio reinicia a contagem (um único timeout)
  useEffect(() => {
    let okTimer = 0
    const onOk = () => {
      clearTimeout(okTimer)
      setOkShown(true)
      okTimer = window.setTimeout(() => setOkShown(false), OK_MS)
    }
    window.addEventListener(CURSOR_OK_EVENT, onOk)
    return () => {
      window.removeEventListener(CURSOR_OK_EVENT, onOk)
      clearTimeout(okTimer)
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    let frame = 0
    let x = 0
    let y = 0
    let lastX: number | null = null
    let lastTime = 0
    let velocity = 0
    let face: Face = 1
    let isActive = false
    let isOutside = false
    let settleTimer = 0
    let punchTimer = 0

    const apply = () => {
      frame = 0
      rootRef.current?.style.setProperty('transform', `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`)
      const degrees = reduceMotion ? 0 : tiltDegrees(tiltLevel(velocity))
      tiltRef.current?.style.setProperty('--tilt', `${degrees}deg`)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      if (lastX !== null) {
        const dx = event.clientX - lastX
        velocity = nextVelocity(velocity, dx, event.timeStamp - lastTime)
        face = nextFace(face, dx)
      }
      lastX = event.clientX
      lastTime = event.timeStamp
      x = event.clientX
      y = event.clientY

      if (!isActive) {
        isActive = true
        root.classList.add(ROOT_CLASS)
        setActive(true)
        setZone(zoneOf(event.target))
      }
      if (isOutside) {
        isOutside = false
        setOutside(false)
      }

      clearTimeout(settleTimer)
      settleTimer = window.setTimeout(() => {
        velocity = 0
        schedule()
      }, SETTLE_MS)
      schedule()
    }

    // O iframe não repassa o mouse: entrar nele chega como pointerover (ou pointerout com destino nele)
    const onOver = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setZone(zoneOf(event.target))
    }
    const onOut = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.relatedTarget instanceof HTMLIFrameElement) setZone('native')
    }

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      clearTimeout(punchTimer)
      setPunchFace(face)
      punchTimer = window.setTimeout(() => setPunchFace(null), PUNCH_MS)
    }

    const onLeave = () => {
      isOutside = true
      setOutside(true)
    }

    const passive = { passive: true }
    document.addEventListener('pointermove', onMove, passive)
    document.addEventListener('pointerover', onOver, passive)
    document.addEventListener('pointerout', onOut, passive)
    document.addEventListener('pointerdown', onDown, passive)
    root.addEventListener('mouseleave', onLeave)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerout', onOut)
      document.removeEventListener('pointerdown', onDown)
      root.removeEventListener('mouseleave', onLeave)
      root.classList.remove(ROOT_CLASS)
      cancelAnimationFrame(frame)
      clearTimeout(settleTimer)
      clearTimeout(punchTimer)
    }
  }, [reduceMotion])

  const punching = punchFace !== null
  const pose = poseFor({ ok: okShown, punching, zone })
  const sprite = SPRITES[pose]
  const visible = active && !outside && zone !== 'native'
  const clickable = zone === 'clickable' && pose === 'point' // sem pulso durante o soco e o OK

  const imgStyle: CSSProperties = {
    // tamanho fixo em px: o preflight (height: auto) recalcularia a altura pela proporção do PNG
    width: sprite.width,
    height: sprite.height,
    transformOrigin: `${sprite.hotspotX}px ${sprite.hotspotY}px`,
    transform: `translate(${-sprite.hotspotX}px, ${-sprite.hotspotY}px)${pose === 'punch' && punchFace === -1 ? ' scaleX(-1)' : ''}`,
  }

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-testid="hand-cursor"
      data-pose={pose}
      className="pointer-events-none fixed top-0 left-0 z-[9999]"
      style={{ visibility: visible ? 'visible' : 'hidden' }}
    >
      <div ref={tiltRef} className={cn('hand-cursor-tilt', reduceMotion && 'hand-cursor-still')}>
        <div
          className={cn(
            'hand-cursor-in',
            !reduceMotion && clickable && 'hand-cursor-pulse',
            !reduceMotion && pose === 'punch' && 'hand-cursor-punch',
            !reduceMotion && pose === 'ok' && 'hand-cursor-ok',
            reduceMotion && clickable && 'hand-cursor-big',
          )}
          style={pose === 'punch' ? ({ '--d': punchFace } as CSSProperties) : undefined}
        >
          <img
            src={SRC[pose]}
            alt=""
            width={sprite.width}
            height={sprite.height}
            draggable={false}
            className="block max-w-none [image-rendering:pixelated]"
            style={imgStyle}
          />
        </div>
      </div>
    </div>
  )
}

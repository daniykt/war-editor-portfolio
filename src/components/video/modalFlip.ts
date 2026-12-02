// Movimento do modal de vídeo (D24): o quadro da capa vai do card ao modal em 4 poses.
// Web Animations direto, sem biblioteca: o Motion não tem passo "pose" para layout.
export const OPEN_MS = 400
export const CLOSE_MS = 200
export const FADE_MS = 150
// jump-start: a primeira pose (25%) já vale no primeiro quadro, sem "pose morta" no começo
export const POSES = 'steps(4, jump-start)'

export type FrameMotion = 'flip' | 'fade' | 'none'

// Celular (< md) com vídeo horizontal: o quadro cresce só +16 px, então vira fade
export function chooseMotion(origin: DOMRect | null, landscape: boolean): FrameMotion {
  if (typeof Element === 'undefined' || typeof Element.prototype.animate !== 'function') return 'none'
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'none'
  const isPhone = !window.matchMedia?.('(min-width: 48rem)').matches
  if (!origin || (isPhone && landscape)) return 'fade'
  // card fora da tela (rotação ou redimensionamento com o modal aberto): só fade
  const visible = origin.bottom > 0 && origin.top < window.innerHeight && origin.right > 0 && origin.left < window.innerWidth
  return visible ? 'flip' : 'fade'
}

// Transformação que leva o quadro (já no lugar final) para cima do card
function toOrigin(frame: DOMRect, origin: DOMRect): string {
  const dx = origin.left - frame.left
  const dy = origin.top - frame.top
  return `translate(${dx}px, ${dy}px) scale(${origin.width / frame.width}, ${origin.height / frame.height})`
}

export function animateOpen(frame: HTMLElement, origin: DOMRect | null, motion: FrameMotion): Animation | null {
  if (motion === 'none') return null
  if (motion === 'fade' || !origin) {
    return frame.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: 'steps(4, end)' })
  }
  const from = toOrigin(frame.getBoundingClientRect(), origin)
  return frame.animate([{ transform: from }, { transform: 'none' }], { duration: OPEN_MS, easing: POSES })
}

// fill: forwards segura a última pose até o Dialog desmontar
export function animateClose(frame: HTMLElement, origin: DOMRect | null, motion: FrameMotion): Animation | null {
  if (motion === 'none') return null
  if (motion === 'fade' || !origin) {
    return frame.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: 'steps(4, end)', fill: 'forwards' })
  }
  const to = toOrigin(frame.getBoundingClientRect(), origin)
  return frame.animate([{ transform: 'none' }, { transform: to }], { duration: CLOSE_MS, easing: POSES, fill: 'forwards' })
}

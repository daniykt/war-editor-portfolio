// Cursor da mão (#65, D19): regras puras, sem DOM, para testar sem navegador

// Só mouse de verdade: com toque ou caneta o cursor do sistema fica
export const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)'

// Onde volta o cursor do sistema (e a mão some): campos de texto, zonas marcadas e o player
export const NATIVE_SELECTOR =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [data-cursor="native"], iframe'
export const CLICKABLE_SELECTOR = 'button:not(:disabled), a[href], [role="button"], summary'
// Zona da joia (Contato): botões e links dentro dela continuam apontando
export const THUMB_SELECTOR = '[data-cursor="thumb"]'

export const SETTLE_MS = 120 // sem movimento por este tempo, a mão volta reta
export const PUNCH_MS = 300 // soco em 4 poses
export const TILT_STEP_DEG = 10
export const OK_MS = 1200 // OK depois de copiar

// Avisa o cursor que algo foi copiado (disparado em window pelo useCopyToClipboard)
export const CURSOR_OK_EVENT = 'cursor:ok'

// Sprites em tamanho "Metade"; hotspot = ponto do clique dentro do sprite
export const SPRITES = {
  point: { width: 22, height: 39, hotspotX: 12, hotspotY: 0 }, // ponta do dedo
  punch: { width: 28, height: 21, hotspotX: 14, hotspotY: 10 }, // centro do punho
  thumb: { width: 28, height: 30, hotspotX: 14, hotspotY: 15 }, // centro da joia
  ok: { width: 22, height: 36, hotspotX: 11, hotspotY: 18 }, // centro do OK
} as const

export type Pose = keyof typeof SPRITES
export type Zone = 'native' | 'clickable' | 'thumb' | 'normal'
export type Face = 1 | -1

// Média móvel da velocidade horizontal, em px/ms
export function nextVelocity(prev: number, dx: number, dt: number) {
  return 0.7 * prev + 0.3 * (dx / Math.max(dt, 1))
}

// 0 parado ou devagar demais; ±1 lento; ±2 rápido (o sinal segue o sentido)
export function tiltLevel(velocity: number) {
  const speed = Math.abs(velocity)
  const level = speed > 0.6 ? 2 : speed > 0.12 ? 1 : 0
  return level === 0 ? 0 : Math.sign(velocity) * level
}

export function tiltDegrees(level: number) {
  return level * TILT_STEP_DEG
}

// Último sentido não nulo: o soco sai para o lado em que o mouse andou
export function nextFace(prev: Face, dx: number): Face {
  if (dx > 0) return 1
  if (dx < 0) return -1
  return prev
}

// Precedência: OK > soco > joia (zona) > aponta
export function poseFor({ ok, punching, zone }: { ok: boolean; punching: boolean; zone: Zone }): Pose {
  if (ok) return 'ok'
  if (punching) return 'punch'
  if (zone === 'thumb') return 'thumb'
  return 'point'
}

export function zoneOf(target: EventTarget | null): Zone {
  if (!(target instanceof Element)) return 'normal'
  if (target.closest(NATIVE_SELECTOR)) return 'native'
  if (target.closest(CLICKABLE_SELECTOR)) return 'clickable'
  if (target.closest(THUMB_SELECTOR)) return 'thumb'
  return 'normal'
}

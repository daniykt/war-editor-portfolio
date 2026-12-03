// Sons de clique (D31): onda quadrada gerada pelo Web Audio, sem arquivos de áudio

type Tone = { from: number; to?: number; at: number; duration: number } // Hz e segundos

export const SOUNDS = {
  click: [{ from: 620, at: 0, duration: 0.045 }],
  copied: [
    { from: 660, at: 0, duration: 0.06 },
    { from: 990, at: 0.06, duration: 0.09 },
  ],
  video: [{ from: 220, to: 660, at: 0, duration: 0.1 }],
} satisfies Record<string, Tone[]>

export type SoundName = keyof typeof SOUNDS

const GAIN = 0.04
const SILENCE = 0.001
const STORAGE_KEY = 'war-sound'

let choice: boolean | null = null // vale mesmo se o localStorage falhar
let byMouse = false // o último clique veio do mouse?
let context: AudioContext | null = null
const listeners = new Set<() => void>()

export function isSoundEnabled() {
  if (choice !== null) return choice
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on' // sem escolha salva: desligado
  } catch {
    return false
  }
}

export function setSoundEnabled(enabled: boolean) {
  choice = enabled
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
  } catch {
    // sem armazenamento (modo restrito): a escolha vale só nesta visita
  }
  listeners.forEach((notify) => notify())
}

export function subscribeSound(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

// O navegador só libera o áudio dentro de um clique: o contexto nasce (ou volta) ali
function getContext() {
  if (!window.AudioContext) return null
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume().catch(() => {})
  return context
}

export function playSound(name: SoundName) {
  if (!byMouse || !isSoundEnabled()) return
  const audio = getContext()
  if (!audio) return

  for (const { from, to, at, duration } of SOUNDS[name] as Tone[]) {
    const start = audio.currentTime + at
    const end = start + duration
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = 'square'
    oscillator.frequency.setValueAtTime(from, start)
    if (to) oscillator.frequency.exponentialRampToValueAtTime(to, end)
    gain.gain.setValueAtTime(GAIN, start)
    gain.gain.exponentialRampToValueAtTime(SILENCE, end)
    oscillator.connect(gain)
    gain.connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }
}

// Um ouvinte para a página toda: cliques de mouse em links e botões.
// data-sound="video" troca o som; data-sound="none" deixa o próprio componente decidir.
export function listenClickSounds() {
  let pointerType = ''

  const onDown = (event: PointerEvent) => {
    pointerType = event.pointerType
  }
  const onClick = (event: MouseEvent) => {
    byMouse = event.detail > 0 && pointerType === 'mouse' // detail 0: teclado ou clique por código
    const element = event.target instanceof Element ? event.target.closest<HTMLElement>('a[href], button') : null
    if (!byMouse || !element) return
    if (element.dataset.sound === 'none') {
      if (isSoundEnabled()) getContext() // libera o áudio para um som que vem depois (cópia)
      return
    }
    playSound(element.dataset.sound === 'video' ? 'video' : 'click')
  }

  // Fase de captura: roda antes do onClick dos componentes
  document.addEventListener('pointerdown', onDown, true)
  document.addEventListener('click', onClick, true)
  return () => {
    byMouse = false
    document.removeEventListener('pointerdown', onDown, true)
    document.removeEventListener('click', onClick, true)
  }
}

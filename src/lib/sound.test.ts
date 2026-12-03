import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listenClickSounds, setSoundEnabled } from '@/lib/sound'

// Áudio de mentira: guarda a primeira frequência de cada oscilador criado
const played: number[] = []
const param = () => ({ setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() })

class AudioContextMock {
  state = 'running'
  currentTime = 0
  destination = {}
  resume = () => Promise.resolve()
  createGain = () => ({ gain: param(), connect: vi.fn() })
  createOscillator = () => ({
    type: '',
    frequency: { ...param(), setValueAtTime: (value: number) => played.push(value) },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  })
}

function click(element: Element, pointerType = 'mouse', detail = 1) {
  const down = new MouseEvent('pointerdown', { bubbles: true })
  Object.defineProperty(down, 'pointerType', { value: pointerType })
  element.dispatchEvent(down)
  element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }))
}

function add(html: string) {
  document.body.innerHTML = html
  return document.body.querySelector('[data-target]')!
}

describe('sons de clique', () => {
  let stop: () => void

  beforeEach(() => {
    vi.stubGlobal('AudioContext', AudioContextMock)
    played.length = 0
    setSoundEnabled(true)
    stop = listenClickSounds()
  })

  afterEach(() => {
    stop()
    setSoundEnabled(false)
    localStorage.clear()
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
  })

  it('toca o clique em botão e em link, inclusive no conteúdo de dentro', () => {
    click(add('<button data-target>ok</button>'))
    click(add('<a href="#x"><span data-target>link</span></a>'))
    expect(played).toEqual([620, 620])
  })

  it('toca o som de vídeo em data-sound="video"', () => {
    click(add('<button data-target data-sound="video">v</button>'))
    expect(played).toEqual([220])
  })

  it('fica em silêncio fora de links e botões e em data-sound="none"', () => {
    click(add('<div data-target>texto</div>'))
    click(add('<button data-target data-sound="none">copiar</button>'))
    expect(played).toEqual([])
  })

  it.each([
    ['toque', 'touch', 1],
    ['caneta', 'pen', 1],
    ['teclado', 'mouse', 0],
  ])('não toca com %s', (_, pointerType, detail) => {
    click(add('<button data-target>ok</button>'), pointerType, detail)
    expect(played).toEqual([])
  })

  it('não toca com o som desligado', () => {
    setSoundEnabled(false)
    click(add('<button data-target>ok</button>'))
    expect(played).toEqual([])
  })
})

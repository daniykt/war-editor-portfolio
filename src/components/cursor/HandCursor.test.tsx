import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HandCursor } from '@/components/cursor/HandCursor'
import { CURSOR_OK_EVENT, FINE_POINTER_QUERY } from '@/components/cursor/cursorRules'

const motion = vi.hoisted(() => ({ reduced: false }))
vi.mock('motion/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('motion/react')>()),
  useReducedMotion: () => motion.reduced,
}))

// matchMedia com "change": o teste decide se o ponteiro é fino
function stubMatchMedia(matches: boolean) {
  const listeners = new Set<() => void>()
  const query = {
    matches,
    media: FINE_POINTER_QUERY,
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
  }
  vi.stubGlobal('matchMedia', vi.fn(() => query))
  return {
    change(next: boolean) {
      query.matches = next
      act(() => listeners.forEach((cb) => cb()))
    },
  }
}

let frames: FrameRequestCallback[] = []
const flushFrames = () => {
  const pending = frames
  frames = []
  pending.forEach((cb) => cb(0))
}

// O jsdom não deixa escolher pointerType nem timeStamp: monta o evento à mão
type PointerInit = { x?: number; y?: number; t?: number; pointerType?: string; button?: number; relatedTarget?: EventTarget | null }
function pointer(type: string, target: EventTarget, { x = 0, y = 0, t = 0, pointerType = 'mouse', button = 0, relatedTarget = null }: PointerInit = {}) {
  const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, button, relatedTarget })
  Object.defineProperties(event, { pointerType: { value: pointerType }, timeStamp: { value: t } })
  act(() => {
    target.dispatchEvent(event)
  })
}
const move = (init: PointerInit = {}, target: EventTarget = document.body) => pointer('pointermove', target, init)

const hand = () => screen.getByTestId('hand-cursor')
const tilt = () => hand().firstElementChild as HTMLElement
const inner = () => tilt().firstElementChild as HTMLElement
const img = () => hand().querySelector('img') as HTMLImageElement
const isVisible = () => hand().style.visibility === 'visible'
const hasRootClass = () => document.documentElement.classList.contains('hand-cursor')

describe('HandCursor', () => {
  beforeEach(() => {
    motion.reduced = false
    frames = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb))
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    document.body.innerHTML = ''
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    document.documentElement.classList.remove('hand-cursor')
  })

  it('não renderiza nada sem ponteiro fino (toque, caneta, sem hover)', () => {
    stubMatchMedia(false)
    const { container } = render(<HandCursor />)
    expect(container).toBeEmptyDOMElement()
    move({ x: 10, y: 10 })
    expect(hasRootClass()).toBe(false)
  })

  it('reage à troca do media query do ponteiro', () => {
    const media = stubMatchMedia(false)
    render(<HandCursor />)
    expect(screen.queryByTestId('hand-cursor')).toBeNull()
    media.change(true)
    expect(hand()).toBeInTheDocument()
    media.change(false)
    expect(screen.queryByTestId('hand-cursor')).toBeNull()
  })

  it('fica escondida e sem a classe no <html> até o 1º movimento de mouse', () => {
    stubMatchMedia(true)
    render(<HandCursor />)
    expect(hand()).toHaveAttribute('aria-hidden', 'true')
    expect(isVisible()).toBe(false)
    expect(hasRootClass()).toBe(false)

    move({ x: 10, y: 10 })
    expect(isVisible()).toBe(true)
    expect(hasRootClass()).toBe(true)
  })

  it('toque e caneta não ligam a mão', () => {
    stubMatchMedia(true)
    render(<HandCursor />)
    move({ x: 10, y: 10, pointerType: 'touch' })
    move({ x: 20, y: 10, pointerType: 'pen' })
    pointer('pointerdown', document.body, { pointerType: 'touch' })
    expect(isVisible()).toBe(false)
    expect(hasRootClass()).toBe(false)
    expect(hand()).toHaveAttribute('data-pose', 'point')
  })

  it('tira a classe do <html> ao desmontar', () => {
    stubMatchMedia(true)
    const { unmount } = render(<HandCursor />)
    move({ x: 10, y: 10 })
    unmount()
    expect(hasRootClass()).toBe(false)
    move({ x: 20, y: 10 })
    expect(hasRootClass()).toBe(false)
  })

  it('põe a ponta do dedo no ponteiro: posição inteira e sprite deslocado pelo hotspot', () => {
    stubMatchMedia(true)
    render(<HandCursor />)
    move({ x: 100.4, y: 50.6 })
    flushFrames()
    expect(hand().style.transform).toBe('translate3d(100px, 51px, 0px)') // o navegador normaliza 0 para 0px
    expect(img().style.transform).toMatch(/^translate\(-12px(, -?0px)?\)$/) // y = 0 pode ser omitido na normalização
    expect(img()).toHaveAttribute('width', '22')
    expect(img()).toHaveAttribute('height', '39')
    expect(img().style.width).toBe('22px') // fixo, sem o height: auto do preflight
    expect(img().style.height).toBe('39px')
  })

  it('move por requestAnimationFrame, no máximo uma vez por quadro', () => {
    stubMatchMedia(true)
    render(<HandCursor />)
    move({ x: 1, t: 0 })
    move({ x: 2, t: 16 })
    move({ x: 3, t: 32 })
    expect(frames).toHaveLength(1)
  })

  it('inclina ±10° devagar, ±20° rápido e volta reta 120 ms depois de parar', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    stubMatchMedia(true)
    render(<HandCursor />)

    move({ x: 100, t: 0 })
    move({ x: 104, t: 10 }) // 0,4 px/ms → v = 0,12... ainda 0
    move({ x: 108, t: 20 }) // v = 0,7 × 0,12 + 0,3 × 0,4 = 0,204 → nível 1
    flushFrames()
    expect(tilt().style.getPropertyValue('--tilt')).toBe('10deg')

    move({ x: 60, t: 30 }) // -4,8 px/ms → nível -2 (para a esquerda)
    flushFrames()
    expect(tilt().style.getPropertyValue('--tilt')).toBe('-20deg')

    act(() => vi.advanceTimersByTime(119))
    flushFrames()
    expect(tilt().style.getPropertyValue('--tilt')).toBe('-20deg')
    act(() => vi.advanceTimersByTime(1))
    flushFrames()
    expect(tilt().style.getPropertyValue('--tilt')).toBe('0deg')
  })

  it('dá o soco ao clicar, espelhado para o último sentido, e volta em 300 ms', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    stubMatchMedia(true)
    render(<HandCursor />)
    move({ x: 100, t: 0 })
    move({ x: 90, t: 10 }) // para a esquerda

    pointer('pointerdown', document.body, { x: 90 })
    expect(hand()).toHaveAttribute('data-pose', 'punch')
    expect(inner()).toHaveClass('hand-cursor-punch')
    expect(inner().style.getPropertyValue('--d')).toBe('-1')
    expect(img().style.transform).toBe('translate(-14px, -10px) scaleX(-1)')
    expect(img()).toHaveAttribute('width', '28')

    act(() => vi.advanceTimersByTime(300))
    expect(hand()).toHaveAttribute('data-pose', 'point')
    expect(inner()).not.toHaveClass('hand-cursor-punch')

    move({ x: 120, t: 20 }) // para a direita
    pointer('pointerdown', document.body, { x: 120 })
    expect(inner().style.getPropertyValue('--d')).toBe('1')
    expect(img().style.transform).toBe('translate(-14px, -10px)')
  })

  it('ignora o botão direito e o toque no pointerdown', () => {
    stubMatchMedia(true)
    render(<HandCursor />)
    move({ x: 10 })
    pointer('pointerdown', document.body, { button: 2 })
    pointer('pointerdown', document.body, { pointerType: 'touch' })
    expect(hand()).toHaveAttribute('data-pose', 'point')
  })

  it.each([
    ['input', '<input data-alvo>'],
    ['textarea', '<textarea data-alvo></textarea>'],
    ['[data-cursor="native"]', '<div data-cursor="native"><span data-alvo>x</span></div>'],
    ['iframe', '<iframe data-alvo></iframe>'],
  ])('some sobre %s e volta fora dele', (_, html) => {
    stubMatchMedia(true)
    document.body.innerHTML = `<p data-fora>fora</p>${html}`
    render(<HandCursor />)
    move({ x: 10 })
    expect(isVisible()).toBe(true)

    pointer('pointerover', document.querySelector('[data-alvo]')!)
    expect(isVisible()).toBe(false)
    pointer('pointerover', document.querySelector('[data-fora]')!)
    expect(isVisible()).toBe(true)
  })

  it('some ao sair para o iframe mesmo sem pointerover nele (pointerout com destino no iframe)', () => {
    stubMatchMedia(true)
    document.body.innerHTML = '<p data-fora>fora</p><iframe></iframe>'
    render(<HandCursor />)
    move({ x: 10 })
    pointer('pointerout', document.querySelector('[data-fora]')!, { relatedTarget: document.querySelector('iframe') })
    expect(isVisible()).toBe(false)
  })

  it('pulsa sobre botão e link', () => {
    stubMatchMedia(true)
    document.body.innerHTML = '<button>b</button><a href="#x">l</a><p>t</p>'
    render(<HandCursor />)
    move({ x: 10 })

    pointer('pointerover', document.querySelector('button')!)
    expect(inner()).toHaveClass('hand-cursor-pulse')
    pointer('pointerover', document.querySelector('p')!)
    expect(inner()).not.toHaveClass('hand-cursor-pulse')
    pointer('pointerover', document.querySelector('a')!)
    expect(inner()).toHaveClass('hand-cursor-pulse')
  })

  it('some quando o mouse sai da janela e volta no próximo movimento', () => {
    stubMatchMedia(true)
    render(<HandCursor />)
    move({ x: 10 })
    act(() => {
      document.documentElement.dispatchEvent(new MouseEvent('mouseleave'))
    })
    expect(isVisible()).toBe(false)
    move({ x: 12 })
    expect(isVisible()).toBe(true)
  })

  it('com movimento reduzido: sem inclinação, sem pulso e sem animação do soco', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    motion.reduced = true
    stubMatchMedia(true)
    document.body.innerHTML = '<button>b</button>'
    render(<HandCursor />)

    move({ x: 0, t: 0 })
    move({ x: 300, t: 10 }) // rápido
    flushFrames()
    expect(tilt().style.getPropertyValue('--tilt')).toBe('0deg')
    expect(tilt()).toHaveClass('hand-cursor-still')

    pointer('pointerover', document.querySelector('button')!)
    expect(inner()).not.toHaveClass('hand-cursor-pulse')
    expect(inner()).toHaveClass('hand-cursor-big')

    pointer('pointerdown', document.querySelector('button')!)
    expect(hand()).toHaveAttribute('data-pose', 'punch')
    expect(inner()).not.toHaveClass('hand-cursor-punch')
  })
})

describe('HandCursor: joia e OK (PR 2)', () => {
  const CONTACT_HTML =
    '<p data-fora>fora</p>' +
    '<section data-cursor="thumb"><p data-fundo>fundo</p><button>Copiar</button><a href="#x">link</a>' +
    '<span data-cursor="native">war.editor</span></section>'
  const sendOk = () => act(() => {
    window.dispatchEvent(new Event(CURSOR_OK_EVENT))
  })

  beforeEach(() => {
    motion.reduced = false
    frames = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb))
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    document.body.innerHTML = CONTACT_HTML
    stubMatchMedia(true)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    document.documentElement.classList.remove('hand-cursor')
  })

  it('mostra a joia no fundo da zona thumb, com tamanho fixo e ponto do clique no centro', () => {
    render(<HandCursor />)
    move({ x: 10 })
    pointer('pointerover', document.querySelector('[data-fundo]')!)
    expect(hand()).toHaveAttribute('data-pose', 'thumb')
    expect(img().getAttribute('src')).toContain('thumbs-up')
    expect(img().style.width).toBe('28px')
    expect(img().style.height).toBe('30px')
    expect(img().style.transform).toBe('translate(-14px, -15px)')

    pointer('pointerover', document.querySelector('[data-fora]')!)
    expect(hand()).toHaveAttribute('data-pose', 'point')
  })

  it('botão e link dentro da zona thumb: mão que aponta, com pulso', () => {
    render(<HandCursor />)
    move({ x: 10 })
    for (const selector of ['button', 'a']) {
      pointer('pointerover', document.querySelector(selector)!)
      expect(hand()).toHaveAttribute('data-pose', 'point')
      expect(inner()).toHaveClass('hand-cursor-pulse')
    }
  })

  it('texto native dentro da zona thumb esconde a mão', () => {
    render(<HandCursor />)
    move({ x: 10 })
    pointer('pointerover', document.querySelector('[data-cursor="native"]')!)
    expect(isVisible()).toBe(false)
  })

  it('o evento cursor:ok mostra o OK e volta à pose da zona depois de 1200 ms', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    render(<HandCursor />)
    move({ x: 10 })
    pointer('pointerover', document.querySelector('[data-fundo]')!)

    sendOk()
    expect(hand()).toHaveAttribute('data-pose', 'ok')
    expect(img().getAttribute('src')).toContain('hands/ok.png')
    expect(img().style.width).toBe('22px')
    expect(img().style.height).toBe('36px')
    expect(img().style.transform).toBe('translate(-11px, -18px)')
    expect(inner()).toHaveClass('hand-cursor-ok')

    act(() => vi.advanceTimersByTime(1199))
    expect(hand()).toHaveAttribute('data-pose', 'ok')
    act(() => vi.advanceTimersByTime(1))
    expect(hand()).toHaveAttribute('data-pose', 'thumb')
    expect(inner()).not.toHaveClass('hand-cursor-ok')
  })

  it('um segundo cursor:ok durante o OK reinicia a contagem', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    render(<HandCursor />)
    move({ x: 10 })

    sendOk()
    act(() => vi.advanceTimersByTime(1000))
    sendOk()
    act(() => vi.advanceTimersByTime(1000)) // 2000 ms desde o 1º, 1000 ms desde o 2º
    expect(hand()).toHaveAttribute('data-pose', 'ok')
    act(() => vi.advanceTimersByTime(200))
    expect(hand()).toHaveAttribute('data-pose', 'point')
  })

  it('OK sobre um botão não pulsa', () => {
    render(<HandCursor />)
    move({ x: 10 })
    pointer('pointerover', document.querySelector('button')!)
    expect(inner()).toHaveClass('hand-cursor-pulse')

    sendOk()
    expect(hand()).toHaveAttribute('data-pose', 'ok')
    expect(inner()).not.toHaveClass('hand-cursor-pulse')
  })

  it('o OK vence o soco (clique em Copiar)', () => {
    render(<HandCursor />)
    move({ x: 10 })
    pointer('pointerdown', document.querySelector('button')!)
    expect(hand()).toHaveAttribute('data-pose', 'punch')
    sendOk()
    expect(hand()).toHaveAttribute('data-pose', 'ok')
    expect(inner()).not.toHaveClass('hand-cursor-punch')
  })

  it('com movimento reduzido, o OK aparece parado (sem okpop)', () => {
    motion.reduced = true
    render(<HandCursor />)
    move({ x: 10 })
    sendOk()
    expect(hand()).toHaveAttribute('data-pose', 'ok')
    expect(inner()).not.toHaveClass('hand-cursor-ok')
  })

  it('ao desmontar, remove o listener do cursor:ok e limpa o timeout', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const add = vi.spyOn(window, 'addEventListener')
    const remove = vi.spyOn(window, 'removeEventListener')
    const { unmount } = render(<HandCursor />)
    move({ x: 10 })
    const onOk = add.mock.calls.find(([type]) => type === CURSOR_OK_EVENT)?.[1]
    expect(onOk).toBeDefined()

    sendOk()
    expect(vi.getTimerCount()).toBeGreaterThan(0)
    unmount()
    expect(remove).toHaveBeenCalledWith(CURSOR_OK_EVENT, onOk)
    expect(vi.getTimerCount()).toBe(0)
  })
})

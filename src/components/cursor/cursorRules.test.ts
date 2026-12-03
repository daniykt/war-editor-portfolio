import { describe, expect, it } from 'vitest'
import {
  CURSOR_OK_EVENT,
  OK_MS,
  SPRITES,
  nextFace,
  nextVelocity,
  poseFor,
  tiltDegrees,
  tiltLevel,
  zoneOf,
} from '@/components/cursor/cursorRules'

describe('nextVelocity', () => {
  it('é a média móvel 0,7 × anterior + 0,3 × (dx / dt), em px/ms', () => {
    expect(nextVelocity(0, 10, 10)).toBeCloseTo(0.3)
    expect(nextVelocity(1, 0, 16)).toBeCloseTo(0.7)
    expect(nextVelocity(0.5, -20, 10)).toBeCloseTo(0.35 - 0.6)
  })

  it('usa dt de no mínimo 1 ms (não divide por zero)', () => {
    expect(nextVelocity(0, 5, 0)).toBeCloseTo(1.5)
    expect(nextVelocity(0, 5, -3)).toBeCloseTo(1.5)
    expect(Number.isFinite(nextVelocity(0, 5, 0))).toBe(true)
  })
})

describe('tiltLevel', () => {
  it('fica em 0 até 0,12 px/ms', () => {
    expect(tiltLevel(0)).toBe(0)
    expect(tiltLevel(0.12)).toBe(0)
    expect(tiltLevel(-0.12)).toBe(0)
  })

  it('vai a ±1 acima de 0,12 e até 0,6', () => {
    expect(tiltLevel(0.13)).toBe(1)
    expect(tiltLevel(0.6)).toBe(1)
    expect(tiltLevel(-0.3)).toBe(-1)
  })

  it('vai a ±2 acima de 0,6', () => {
    expect(tiltLevel(0.61)).toBe(2)
    expect(tiltLevel(-5)).toBe(-2)
  })
})

describe('tiltDegrees', () => {
  it('é o nível × 10°', () => {
    expect(tiltDegrees(0)).toBe(0)
    expect(tiltDegrees(1)).toBe(10)
    expect(tiltDegrees(-2)).toBe(-20)
  })
})

describe('sentido e pose do soco', () => {
  it('segue o último sentido não nulo do mouse', () => {
    expect(nextFace(1, -4)).toBe(-1)
    expect(nextFace(-1, 3)).toBe(1)
    expect(nextFace(-1, 0)).toBe(-1)
    expect(nextFace(1, 0)).toBe(1)
  })

  it('troca para o punho só durante o soco', () => {
    expect(poseFor({ ok: false, punching: false, zone: 'normal' })).toBe('point')
    expect(poseFor({ ok: false, punching: true, zone: 'normal' })).toBe('punch')
  })

  it('tem o ponto do clique na ponta do dedo e no centro do punho', () => {
    expect(SPRITES.point).toEqual({ width: 22, height: 39, hotspotX: 12, hotspotY: 0 })
    expect(SPRITES.punch).toEqual({ width: 28, height: 21, hotspotX: 14, hotspotY: 10 })
  })
})

describe('joia e OK (PR 2)', () => {
  it('mostra a joia na zona thumb e aponta no resto', () => {
    expect(poseFor({ ok: false, punching: false, zone: 'thumb' })).toBe('thumb')
    expect(poseFor({ ok: false, punching: false, zone: 'clickable' })).toBe('point')
    expect(poseFor({ ok: false, punching: false, zone: 'native' })).toBe('point')
  })

  it('precedência: OK > soco > joia > aponta', () => {
    expect(poseFor({ ok: true, punching: true, zone: 'thumb' })).toBe('ok')
    expect(poseFor({ ok: true, punching: false, zone: 'clickable' })).toBe('ok')
    expect(poseFor({ ok: false, punching: true, zone: 'thumb' })).toBe('punch')
    expect(poseFor({ ok: false, punching: false, zone: 'thumb' })).toBe('thumb')
  })

  it('tem os tamanhos fixos e os pontos do clique da joia e do OK', () => {
    expect(SPRITES.thumb).toEqual({ width: 28, height: 30, hotspotX: 14, hotspotY: 15 })
    expect(SPRITES.ok).toEqual({ width: 22, height: 36, hotspotX: 11, hotspotY: 18 })
  })

  it('o OK dura 1,2 s e o evento se chama cursor:ok', () => {
    expect(OK_MS).toBe(1200)
    expect(CURSOR_OK_EVENT).toBe('cursor:ok')
  })
})

describe('zoneOf', () => {
  function el(html: string) {
    document.body.innerHTML = html
    return document.body.querySelector('[data-alvo]') as Element
  }

  it('cursor do sistema em campos, zonas marcadas e iframe', () => {
    expect(zoneOf(el('<input data-alvo>'))).toBe('native')
    expect(zoneOf(el('<textarea data-alvo></textarea>'))).toBe('native')
    expect(zoneOf(el('<select data-alvo></select>'))).toBe('native')
    expect(zoneOf(el('<div contenteditable="true"><b data-alvo>x</b></div>'))).toBe('native')
    expect(zoneOf(el('<div data-cursor="native"><span data-alvo>x</span></div>'))).toBe('native')
    expect(zoneOf(el('<iframe data-alvo></iframe>'))).toBe('native')
  })

  it('pulsa em botão, link, role="button" e summary', () => {
    expect(zoneOf(el('<button><span data-alvo>x</span></button>'))).toBe('clickable')
    expect(zoneOf(el('<a href="#x" data-alvo>x</a>'))).toBe('clickable')
    expect(zoneOf(el('<div role="button" data-alvo>x</div>'))).toBe('clickable')
    expect(zoneOf(el('<details><summary data-alvo>x</summary></details>'))).toBe('clickable')
  })

  it('zona joia em [data-cursor="thumb"] e no que está dentro dela', () => {
    expect(zoneOf(el('<section data-cursor="thumb" data-alvo></section>'))).toBe('thumb')
    expect(zoneOf(el('<section data-cursor="thumb"><p><span data-alvo>x</span></p></section>'))).toBe('thumb')
  })

  it('prioridade: native > clickable > thumb > normal', () => {
    // texto nativo dentro da zona joia (e dentro de um botão): cursor do sistema
    expect(zoneOf(el('<section data-cursor="thumb"><button><span data-cursor="native" data-alvo>x</span></button></section>'))).toBe('native')
    // botão e link dentro da zona joia continuam clicáveis
    expect(zoneOf(el('<section data-cursor="thumb"><button data-alvo>x</button></section>'))).toBe('clickable')
    expect(zoneOf(el('<section data-cursor="thumb"><a href="#x"><span data-alvo>x</span></a></section>'))).toBe('clickable')
    // fora de tudo
    expect(zoneOf(el('<section><p data-alvo>x</p></section>'))).toBe('normal')
  })

  it('pose normal no resto, em botão desabilitado e em link sem href', () => {
    expect(zoneOf(el('<p data-alvo>x</p>'))).toBe('normal')
    expect(zoneOf(el('<button disabled data-alvo>x</button>'))).toBe('normal')
    expect(zoneOf(el('<a data-alvo>x</a>'))).toBe('normal')
    expect(zoneOf(el('<div contenteditable="false" data-alvo>x</div>'))).toBe('normal')
    expect(zoneOf(null)).toBe('normal')
  })
})

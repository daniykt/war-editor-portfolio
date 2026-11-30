import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TiltCard } from './TiltCard'

const TILT_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

function stubMatchMedia(matches: boolean) {
  const matchMedia = vi.fn((query: string) => ({ matches, media: query }) as MediaQueryList)
  vi.stubGlobal('matchMedia', matchMedia)
  return matchMedia
}

function renderCard() {
  render(
    <TiltCard>
      <p>Retrato</p>
    </TiltCard>,
  )
  const card = screen.getByText('Retrato').parentElement as HTMLElement
  const area = card.parentElement as HTMLElement
  return { card, area }
}

describe('TiltCard', () => {
  beforeEach(() => {
    // Área de 400×500 a partir da origem
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 500,
    } as DOMRect)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('inclina para o lado do mouse', () => {
    const matchMedia = stubMatchMedia(true)
    const { card, area } = renderCard()

    fireEvent.pointerMove(area, { pointerType: 'mouse', clientX: 400, clientY: 250 })

    expect(matchMedia).toHaveBeenCalledWith(TILT_QUERY)
    expect(card.style.transform).toBe('perspective(1000px) rotateX(0deg) rotateY(6deg)')
  })

  it('volta à posição original ao sair', () => {
    stubMatchMedia(true)
    const { card, area } = renderCard()

    fireEvent.pointerMove(area, { pointerType: 'mouse', clientX: 400, clientY: 250 })
    fireEvent.pointerLeave(area)

    expect(card.style.transform).toBe('')
  })

  it('não inclina no toque', () => {
    stubMatchMedia(true)
    const { card, area } = renderCard()

    fireEvent.pointerMove(area, { pointerType: 'touch', clientX: 400, clientY: 250 })

    expect(card.style.transform).toBe('')
  })

  it('não inclina quando a media query não corresponde', () => {
    stubMatchMedia(false)
    const { card, area } = renderCard()

    fireEvent.pointerMove(area, { pointerType: 'mouse', clientX: 400, clientY: 250 })

    expect(card.style.transform).toBe('')
  })
})

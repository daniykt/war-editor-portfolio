import type { ReactNode } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PortraitStage } from './PortraitStage'

const motion = vi.hoisted(() => ({ reduced: false }))
vi.mock('motion/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('motion/react')>()),
  useReducedMotion: () => motion.reduced,
}))

// IntersectionObserver controlável: o teste decide quando o retrato "entra na tela"
let enterView = () => {}
vi.stubGlobal(
  'IntersectionObserver',
  class {
    readonly root = null
    readonly rootMargin = ''
    readonly thresholds: number[] = []
    private callback: IntersectionObserverCallback
    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback
    }
    observe(target: Element) {
      enterView = () =>
        this.callback(
          [{ isIntersecting: true, target } as unknown as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        )
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  },
)

// Mesmo provider do app (LazyMotion strict)
function renderStage(children?: ReactNode) {
  return render(
    <LazyMotion features={domAnimation} strict>
      <PortraitStage photo="/foto.webp" alt="Retrato">
        {children}
      </PortraitStage>
    </LazyMotion>,
  )
}

// O <g> que envolve a mão é o que recebe a opacidade
const handGroup = (container: HTMLElement, id: string) => container.querySelector(`[data-hand="${id}"]`)?.parentElement as Element

describe('PortraitStage', () => {
  beforeEach(() => {
    motion.reduced = false
  })

  it('mostra a foto com o texto alternativo', () => {
    renderStage()
    expect(screen.getByRole('img', { name: 'Retrato' })).toHaveAttribute('src', '/foto.webp')
  })

  it('esconde o desenho decorativo do leitor de tela', () => {
    const { container } = renderStage()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('desenha as sete mãos na ordem do fluxo de edição', () => {
    const { container } = renderStage()
    const ids = Array.from(container.querySelectorAll('[data-hand]'), (el) => el.getAttribute('data-hand'))
    expect(ids).toEqual(['point-side', 'point-up', 'move', 'cut', 'punch', 'ok', 'thumbs-up'])
  })

  it('mostra o conteúdo sobreposto', () => {
    renderStage(<p>Legenda</p>)
    expect(screen.getByText('Legenda')).toBeInTheDocument()
  })

  it('começa com as mãos escondidas, antes de o retrato entrar na tela', () => {
    const { container } = renderStage()
    expect(handGroup(container, 'point-side')).toHaveStyle({ opacity: '0' })
    expect(handGroup(container, 'thumbs-up')).toHaveStyle({ opacity: '0' })
  })

  it('mostra as sete mãos, uma depois da outra, quando o retrato entra na tela', async () => {
    const { container } = renderStage()
    act(() => enterView())

    await waitFor(() => expect(handGroup(container, 'point-side')).toHaveStyle({ opacity: '1' }))
    // a última só chega depois das outras
    expect(handGroup(container, 'thumbs-up')).toHaveStyle({ opacity: '0' })
    await waitFor(() => expect(handGroup(container, 'thumbs-up')).toHaveStyle({ opacity: '1' }), { timeout: 3000 })
  })

  it('com movimento reduzido, as mãos já nascem no lugar, sem fade', () => {
    motion.reduced = true
    const { container } = renderStage()
    for (const id of ['point-side', 'cut', 'thumbs-up']) {
      expect(handGroup(container, id)).toHaveStyle({ opacity: '1' })
    }
  })
})

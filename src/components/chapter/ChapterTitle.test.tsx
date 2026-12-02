import type { ComponentProps } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { describe, expect, it, vi } from 'vitest'
import { ChapterTitle } from './ChapterTitle'

// IntersectionObserver controlável. Fica no topo porque o Motion cria o
// observer uma vez e o reaproveita entre os testes.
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

function renderTitle(props: Partial<ComponentProps<typeof ChapterTitle>> = {}) {
  render(
    <LazyMotion features={domAnimation} strict>
      <ChapterTitle eyebrow="TALKING-HEAD" title="Histórias que prendem até o fim." {...props} />
    </LazyMotion>,
  )
}

describe('ChapterTitle', () => {
  it('anuncia o título completo como heading de nível 2', () => {
    renderTitle({ number: 1 })
    expect(screen.getByRole('heading', { level: 2, name: 'Histórias que prendem até o fim.' })).toBeInTheDocument()
  })

  it('mostra o número com dois dígitos e o esconde dos leitores de tela', () => {
    renderTitle({ number: 1 })
    expect(screen.getByText('01')).toHaveAttribute('aria-hidden', 'true')
  })

  it('não mostra número na variante do Contact', () => {
    renderTitle()
    expect(screen.queryByText(/^\d{2}$/)).not.toBeInTheDocument()
  })

  it('usa o id recebido no heading', () => {
    renderTitle({ id: 'work-title' })
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('id', 'work-title')
  })

  it('gera um id para o heading quando não recebe um', () => {
    renderTitle()
    expect(screen.getByRole('heading', { level: 2 }).id).not.toBe('')
  })

  it('pinta o rótulo na cor de destaque e deixa o título e o número como estavam', () => {
    renderTitle({ number: 1 })
    expect(screen.getByText('TALKING-HEAD')).toHaveClass('text-accent')
    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('text-primary')
    expect(screen.getByText('01')).toHaveClass('text-primary/40')
  })

  it('afasta o texto do topo quando há número', () => {
    renderTitle({ number: 1 })
    expect(screen.getByText('TALKING-HEAD').parentElement).toHaveClass('md:pt-4')
  })

  it('não afasta o texto do topo sem número', () => {
    renderTitle()
    expect(screen.getByText('TALKING-HEAD').parentElement).not.toHaveClass('md:pt-4')
  })

  it('mostra as palavras novas quando o título ganha palavras depois da entrada', async () => {
    const tree = (title: string) => (
      <LazyMotion features={domAnimation} strict>
        <ChapterTitle eyebrow="TALKING-HEAD" title={title} />
      </LazyMotion>
    )
    const { rerender } = render(tree('Um dois'))
    expect(screen.getByText('dois')).toHaveStyle({ opacity: '0' })

    act(() => enterView())
    await waitFor(() => expect(screen.getByText('dois')).toHaveStyle({ opacity: '1' }))

    rerender(tree('Um dois três quatro'))
    await waitFor(() => expect(screen.getByText('três')).toHaveStyle({ opacity: '1' }))
    await waitFor(() => expect(screen.getByText('quatro')).toHaveStyle({ opacity: '1' }))
  })
})

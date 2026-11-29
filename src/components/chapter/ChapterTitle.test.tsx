import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { describe, expect, it } from 'vitest'
import { ChapterTitle } from './ChapterTitle'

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

  it('afasta o texto do topo quando há número', () => {
    renderTitle({ number: 1 })
    expect(screen.getByText('TALKING-HEAD').parentElement).toHaveClass('md:pt-4')
  })

  it('não afasta o texto do topo sem número', () => {
    renderTitle()
    expect(screen.getByText('TALKING-HEAD').parentElement).not.toHaveClass('md:pt-4')
  })
})

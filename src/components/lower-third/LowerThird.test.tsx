import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { describe, expect, it } from 'vitest'
import { LowerThird } from './LowerThird'

// Mesmo provider do app (LazyMotion strict), como em ChapterTitle.test.tsx
function renderLowerThird(props: ComponentProps<typeof LowerThird>) {
  return render(
    <LazyMotion features={domAnimation} strict>
      <LowerThird {...props} />
    </LazyMotion>,
  )
}

describe('LowerThird', () => {
  it('mostra nome e detalhe', () => {
    renderLowerThird({ name: 'Cliente Exemplo', detail: '@canalexemplo' })
    expect(screen.getByText('Cliente Exemplo')).toBeInTheDocument()
    expect(screen.getByText('@canalexemplo')).toBeInTheDocument()
  })

  it('lê número e unidade juntos e esconde a versão visual do leitor de tela', () => {
    renderLowerThird({ name: 'Cliente Exemplo', detail: '@canalexemplo', stat: { value: '000K', unit: 'inscritos' } })
    expect(screen.getByText('000K inscritos')).toHaveClass('sr-only')
    expect(screen.getByText('000K')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('inscritos')).toHaveAttribute('aria-hidden', 'true')
  })

  it('sem stat, não desenha o bloco do número', () => {
    const { container } = renderLowerThird({ name: 'Cliente Exemplo', detail: '@canalexemplo' })
    expect(container.querySelector('.font-display')).toBeNull()
  })

  it('mostra a foto como decorativa quando recebe photo', () => {
    const { container } = renderLowerThird({ name: 'Cliente Exemplo', detail: '@canalexemplo', photo: '/foto.webp' })
    const img = container.querySelector('img')
    expect(img).toHaveAttribute('src', '/foto.webp')
    expect(img).toHaveAttribute('alt', '')
  })

  it('sem photo, não desenha imagem', () => {
    const { container } = renderLowerThird({ name: 'Cliente Exemplo', detail: '@canalexemplo' })
    expect(container.querySelector('img')).toBeNull()
  })
})

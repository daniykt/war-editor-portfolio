import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PortraitStage } from './PortraitStage'

describe('PortraitStage', () => {
  it('mostra a foto com o texto alternativo', () => {
    render(<PortraitStage photo="/foto.webp" alt="Retrato de exemplo" />)
    expect(screen.getByRole('img', { name: 'Retrato de exemplo' })).toHaveAttribute('src', '/foto.webp')
  })

  it('esconde o desenho decorativo do leitor de tela', () => {
    const { container } = render(<PortraitStage photo="/foto.webp" alt="Retrato" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('desenha as sete mãos na ordem do fluxo de edição', () => {
    const { container } = render(<PortraitStage photo="/foto.webp" alt="Retrato" />)
    const ids = Array.from(container.querySelectorAll('[data-hand]'), (el) => el.getAttribute('data-hand'))
    expect(ids).toEqual(['point-side', 'point-up', 'move', 'cut', 'punch', 'ok', 'thumbs-up'])
  })

  it('mostra o conteúdo sobreposto', () => {
    render(
      <PortraitStage photo="/foto.webp" alt="Retrato">
        <p>Legenda</p>
      </PortraitStage>,
    )
    expect(screen.getByText('Legenda')).toBeInTheDocument()
  })
})

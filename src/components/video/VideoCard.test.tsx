import type { ComponentProps } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import { VideoCard } from './VideoCard'

function renderCard(props: Partial<ComponentProps<typeof VideoCard>> = {}) {
  localStorage.setItem('war-language', 'pt')
  const { container } = render(
    <LanguageProvider>
      <VideoCard
        video={{ id: 'abc123', format: 'landscape' }}
        number={1}
        title="Talking-head 01"
        label="TALKING-HEAD"
        {...props}
      />
    </LanguageProvider>,
  )
  // alt="" tira a imagem da árvore de acessibilidade, então buscamos pelo seletor
  // função: o card troca o elemento <img> quando tenta outra capa
  const getImg = () => container.querySelector('img') as HTMLImageElement
  return { img: getImg(), getImg }
}

describe('VideoCard', () => {
  beforeEach(() => localStorage.clear())

  it('é um botão com o nome "Assistir: <título>"', () => {
    renderCard()
    expect(screen.getByRole('button', { name: 'Assistir: Talking-head 01' })).toBeInTheDocument()
  })

  it('abre o modal com o vídeo certo ao clicar', async () => {
    renderCard()
    await userEvent.setup().click(screen.getByRole('button', { name: /assistir/i }))

    expect(await screen.findByRole('dialog', { name: 'Talking-head 01' })).toBeInTheDocument()
    expect(screen.getByTitle('Talking-head 01')).toHaveAttribute('src', expect.stringContaining('embed/abc123'))
  })

  it('mostra a cartela piscando enquanto a imagem carrega', () => {
    const { img } = renderCard()
    const [cartela] = screen.getAllByText('01') // a cartela vem antes da faixa no DOM
    expect(cartela).toHaveClass('motion-safe:animate-cartela')
    expect(img).toHaveClass('opacity-0')
  })

  it('cai para a hqdefault quando a capa grande não existe (quadro cinza de 120px)', () => {
    const { img, getImg } = renderCard()
    expect(img.src).toContain('/maxresdefault.jpg')

    Object.defineProperty(img, 'naturalWidth', { value: 120 })
    fireEvent.load(img)

    expect(getImg().src).toContain('/hqdefault.jpg')
    expect(getImg()).toHaveClass('opacity-0') // continua carregando
  })

  it('mantém a cartela parada se todas as capas falharem', () => {
    const { img, getImg } = renderCard()
    fireEvent.error(img) // maxresdefault
    expect(getImg().src).toContain('/hqdefault.jpg')
    fireEvent.error(getImg()) // hqdefault
    const [cartela] = screen.getAllByText('01')
    expect(screen.getAllByText('01')).toHaveLength(2)
    expect(cartela).not.toHaveClass('motion-safe:animate-cartela')
  })

  it('tira a cartela e mostra a imagem quando ela carrega', () => {
    const { img } = renderCard()
    fireEvent.load(img)
    expect(screen.getAllByText('01')).toHaveLength(1) // só o da faixa
    expect(img).not.toHaveClass('opacity-0')
  })

  it('carrega lazy por padrão e eager com prioridade alta quando priority', () => {
    const { img } = renderCard()
    expect(img).toHaveAttribute('loading', 'lazy')

    const { img: heroImg } = renderCard({ number: 0, priority: true })
    expect(heroImg).toHaveAttribute('loading', 'eager')
    expect(heroImg).toHaveAttribute('fetchpriority', 'high')
  })

  it('esconde a capa do card enquanto o modal está aberto (a capa "sai" com o quadro)', async () => {
    const { img } = renderCard()
    expect(img.className).toContain('group-data-popup-open:invisible')

    const button = screen.getByRole('button', { name: /assistir/i })
    await userEvent.setup().click(button)

    expect(button).toHaveAttribute('data-popup-open')
  })
})

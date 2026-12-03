import type { ComponentProps } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import { VideoCard } from './VideoCard'

function renderCard(props: Partial<ComponentProps<typeof VideoCard>> = {}, language: 'pt' | 'en' = 'pt') {
  localStorage.setItem('war-language', language)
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
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  // O jsdom não desenha em canvas: basta um contexto que aceite o drawImage
  const mockCanvas = () =>
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: vi.fn() } as never)

  it('é um botão com o nome "<número> <título> <categoria>. Assistir"', () => {
    renderCard()
    expect(screen.getByRole('button', { name: '01 Talking-head 01 TALKING-HEAD. Assistir' })).toBeInTheDocument()
  })

  // WCAG 2.5.3: o nome contém o texto visível, na mesma ordem, e termina com a ação
  it.each([
    ['pt', 'Assistir'],
    ['en', 'Watch'],
  ] as const)('o nome contém número, título e categoria visíveis, nessa ordem, e termina com a ação (%s)', (language, action) => {
    renderCard({}, language)
    const button = screen.getByRole('button')
    const name = button.getAttribute('aria-label') ?? ''

    const parts = ['01', 'Talking-head 01', 'TALKING-HEAD'].map((text) => {
      expect(within(button).getAllByText(text).length).toBeGreaterThan(0) // é texto visível do cartão
      return name.indexOf(text)
    })
    expect(parts.every((position) => position >= 0)).toBe(true)
    expect(parts).toEqual([...parts].sort((a, b) => a - b))
    expect(name.endsWith(`. ${action}`)).toBe(true)
  })

  // O axe lê o texto do DOM: sem os espaços, vira "01Talking-head 01TALKING-HEAD" e a auditoria falha
  it('separa por espaço o número, o título e a categoria no texto do DOM', () => {
    renderCard({ title: 'Defeat Lust' })
    fireEvent.load(screen.getByRole('button').querySelector('img') as HTMLImageElement) // tira a cartela
    expect(screen.getByRole('button').textContent).toContain('01 Defeat Lust TALKING-HEAD')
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

  it('com priority, o aviso de espera só aparece depois de 600 ms, sem a cartela', () => {
    vi.useFakeTimers()
    renderCard({ number: 0, priority: true })
    act(() => vi.advanceTimersByTime(599))
    expect(screen.queryByTestId('pixel-wait')).not.toBeInTheDocument()

    act(() => vi.advanceTimersByTime(1))
    expect(screen.getByTestId('pixel-wait')).toBeInTheDocument()
    expect(screen.getAllByText('00')).toHaveLength(1) // só o da faixa
  })

  it('com priority, a capa entra em pixels e depois fica nítida, uma vez só', () => {
    vi.useFakeTimers()
    mockCanvas()
    const { img } = renderCard({ number: 0, priority: true })
    fireEvent.load(img)
    expect(screen.getByTestId('pixel-reveal')).toBeInTheDocument()
    expect(img).toHaveClass('opacity-0')

    act(() => vi.advanceTimersByTime(450))
    expect(screen.queryByTestId('pixel-reveal')).not.toBeInTheDocument()
    expect(img).not.toHaveClass('opacity-0')

    fireEvent.load(img)
    expect(screen.queryByTestId('pixel-reveal')).not.toBeInTheDocument()
  })

  it('com movimento reduzido, a capa do topo aparece direto', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const { img } = renderCard({ number: 0, priority: true })
    fireEvent.load(img)
    expect(screen.queryByTestId('pixel-reveal')).not.toBeInTheDocument()
    expect(img).not.toHaveClass('opacity-0')
  })

  it('os cards das seções não têm entrada em pixels', () => {
    const { img } = renderCard()
    fireEvent.load(img)
    expect(screen.queryByTestId('pixel-reveal')).not.toBeInTheDocument()
  })

  it('com priority, a capa que falha mostra a cartela parada na hora', () => {
    const { img } = renderCard({ video: { id: 'abc123', format: 'landscape', thumbnail: '/capa.webp' }, number: 0, priority: true })
    fireEvent.error(img)
    const [cartela] = screen.getAllByText('00')
    expect(screen.getAllByText('00')).toHaveLength(2)
    expect(cartela).not.toHaveClass('motion-safe:animate-cartela')
  })

  it('esconde a capa do card enquanto o modal está aberto (a capa "sai" com o quadro)', async () => {
    const { img } = renderCard()
    expect(img.className).toContain('group-data-popup-open:invisible')

    const button = screen.getByRole('button', { name: /assistir/i })
    await userEvent.setup().click(button)

    expect(button).toHaveAttribute('data-popup-open')
  })
})

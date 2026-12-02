import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Nav } from '@/components/layout/Nav'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import type { Language } from '@/i18n/types'

// IntersectionObserver de mentira: o teste decide quando cada seção "entra na faixa de leitura"
type Recorded = { callback: IntersectionObserverCallback; targets: Element[] }
const recorded: Recorded[] = []

class IntersectionObserverMock {
  private readonly record: Recorded
  constructor(callback: IntersectionObserverCallback) {
    this.record = { callback, targets: [] }
    recorded.push(this.record)
  }
  observe(target: Element) {
    this.record.targets.push(target)
  }
  unobserve() {}
  disconnect() {
    this.record.targets = []
  }
  takeRecords() {
    return []
  }
}

// Avisa todos os observers que observam a seção com esse id
function notify(id: string, isIntersecting: boolean) {
  act(() => {
    for (const { callback, targets } of recorded) {
      const target = targets.find((el) => el.id === id)
      if (target) callback([{ isIntersecting, target } as unknown as IntersectionObserverEntry], {} as IntersectionObserver)
    }
  })
}

// Grava o idioma antes do render: sem isso o Provider decidiria pelo navigator.language do jsdom
function renderNav(language: Language = 'pt') {
  localStorage.setItem('war-language', language)
  render(
    <LanguageProvider>
      <Nav />
    </LanguageProvider>,
  )
}

// O toggle é um grupo rotulado: "Idioma" em PT, "Language" em EN
function getToggle(groupName: string) {
  const group = screen.getByRole('group', { name: groupName })
  return {
    pt: within(group).getByRole('button', { name: 'PT' }),
    en: within(group).getByRole('button', { name: 'EN' }),
  }
}

describe('Nav: troca de idioma', () => {
  beforeEach(() => localStorage.clear())

  it('marca como selecionado o idioma salvo', () => {
    renderNav('pt')
    const { pt, en } = getToggle('Idioma')
    expect(pt).toHaveAttribute('aria-pressed', 'true')
    expect(en).toHaveAttribute('aria-pressed', 'false')
  })

  it('troca os textos da Nav e o estado do toggle ao clicar em EN', async () => {
    renderNav('pt')
    expect(screen.getByRole('link', { name: 'Trabalhos' })).toBeInTheDocument()

    await userEvent.setup().click(getToggle('Idioma').en)

    expect(screen.getByRole('link', { name: 'Work' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Trabalhos' })).not.toBeInTheDocument()
    // o rótulo do grupo também foi traduzido: agora é "Language"
    const { pt, en } = getToggle('Language')
    expect(en).toHaveAttribute('aria-pressed', 'true')
    expect(pt).toHaveAttribute('aria-pressed', 'false')
  })

  it('atualiza o lang do <html> e salva a escolha ao clicar em EN', async () => {
    renderNav('pt')
    await userEvent.setup().click(getToggle('Idioma').en)

    expect(document.documentElement.lang).toBe('en')
    expect(localStorage.getItem('war-language')).toBe('en')
  })

  it('volta para PT ao clicar em PT', async () => {
    renderNav('en')
    await userEvent.setup().click(getToggle('Language').pt)

    expect(screen.getByRole('link', { name: 'Trabalhos' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('pt-BR')
    expect(localStorage.getItem('war-language')).toBe('pt')
    expect(getToggle('Idioma').pt).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('Nav: animação da troca de idioma', () => {
  // O jsdom não tem View Transitions: o mock chama o callback na hora, como o navegador faria
  function mockViewTransition() {
    const start = vi.fn((update: () => void) => {
      update()
      return {} as ViewTransition
    })
    document.startViewTransition = start as unknown as typeof document.startViewTransition
    return start
  }

  beforeEach(() => localStorage.clear())
  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition')
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('usa a View Transitions API e troca o idioma ao clicar em EN', async () => {
    const start = mockViewTransition()
    renderNav('pt')

    await userEvent.setup().click(getToggle('Idioma').en)

    expect(start).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('link', { name: 'Work' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })

  it('troca sem chamar a API com prefers-reduced-motion', async () => {
    const start = mockViewTransition()
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query }) as MediaQueryList)
    renderNav('pt')

    await userEvent.setup().click(getToggle('Idioma').en)

    expect(start).not.toHaveBeenCalled()
    expect(screen.getByRole('link', { name: 'Work' })).toBeInTheDocument()
  })

  it('não chama a API ao clicar no idioma já selecionado', async () => {
    const start = mockViewTransition()
    renderNav('pt')

    await userEvent.setup().click(getToggle('Idioma').pt)

    expect(start).not.toHaveBeenCalled()
    expect(getToggle('Idioma').pt).toHaveAttribute('aria-pressed', 'true')
  })

  it('mantém o foco no botão clicado após a troca', async () => {
    mockViewTransition()
    renderNav('pt')
    const { en } = getToggle('Idioma')

    await userEvent.setup().click(en)

    expect(getToggle('Language').en).toBe(en)
    expect(en).toHaveFocus()
  })
})

describe('Nav: com seções na página', () => {
  const original = window.IntersectionObserver

  beforeEach(() => {
    localStorage.setItem('war-language', 'pt')
    recorded.length = 0
    vi.stubGlobal('IntersectionObserver', IntersectionObserverMock)
    render(
      <LanguageProvider>
        <Nav />
        {['work', 'motion', 'feedback', 'about', 'contact'].map((id) => (
          <section key={id} id={id} />
        ))}
      </LanguageProvider>,
    )
  })
  afterEach(() => {
    Reflect.deleteProperty(window, 'scrollY')
    vi.stubGlobal('IntersectionObserver', original)
  })

  it('barra flutuante: some no mobile enquanto o Contact está na tela', () => {
    const bar = screen.getByRole('list')

    notify('contact', true)
    expect(bar).toHaveClass('max-lg:invisible')
    expect(bar).toHaveClass('max-lg:opacity-0')

    notify('contact', false)
    expect(bar).not.toHaveClass('max-lg:invisible')
    expect(bar).not.toHaveClass('max-lg:opacity-0')
  })

  it('marca Trabalhos como atual em #work e em #motion, e só ele', () => {
    notify('work', true)
    expect(screen.getByRole('link', { name: 'Trabalhos' })).toHaveAttribute('aria-current', 'location')

    notify('work', false)
    notify('motion', true)
    expect(screen.getByRole('link', { name: 'Trabalhos' })).toHaveAttribute('aria-current', 'location')
    expect(screen.getByRole('link', { name: 'Sobre' })).not.toHaveAttribute('aria-current')
  })

  it('marca Sobre e Contato quando as seções chegam à faixa de leitura', () => {
    notify('about', true)
    expect(screen.getByRole('link', { name: 'Sobre' })).toHaveAttribute('aria-current', 'location')
    expect(screen.getByRole('link', { name: 'Trabalhos' })).not.toHaveAttribute('aria-current')

    notify('about', false)
    notify('contact', true)
    expect(screen.getByRole('link', { name: /Contato/ })).toHaveAttribute('aria-current', 'location')
    expect(screen.getByRole('link', { name: 'Sobre' })).not.toHaveAttribute('aria-current')
  })

  it('nenhum link fica atual quando nenhuma seção da nav está na faixa (Hero, Depoimentos)', () => {
    notify('work', true)
    notify('work', false)

    for (const link of screen.getAllByRole('link')) expect(link).not.toHaveAttribute('aria-current')
  })

  it('o header ganha fundo e fica compacto ao rolar, e volta ao topo', () => {
    const header = screen.getByRole('banner')
    expect(header).not.toHaveClass('lg:bg-bg')

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 120, configurable: true })
      window.dispatchEvent(new Event('scroll'))
    })
    expect(header).toHaveClass('lg:bg-bg')

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
      window.dispatchEvent(new Event('scroll'))
    })
    expect(header).not.toHaveClass('lg:bg-bg')
  })
})

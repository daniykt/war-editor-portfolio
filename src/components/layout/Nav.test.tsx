import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Nav } from '@/components/layout/Nav'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import type { Language } from '@/i18n/types'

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

describe('Nav: barra flutuante', () => {
  const original = window.IntersectionObserver
  afterEach(() => vi.stubGlobal('IntersectionObserver', original))

  it('some no mobile enquanto o Contact está na tela', () => {
    // Mock local: o teste decide quando a seção "entra na tela"
    let notify: (isIntersecting: boolean) => void = () => {}
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          notify = (isIntersecting) =>
            callback([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
        }
        observe() {}
        disconnect() {}
      },
    )
    render(
      <LanguageProvider>
        <Nav />
        <section id="contact" />
      </LanguageProvider>,
    )
    const bar = screen.getByRole('list')

    act(() => notify(true))
    expect(bar).toHaveClass('max-lg:invisible')
    expect(bar).toHaveClass('max-lg:opacity-0')

    act(() => notify(false))
    expect(bar).not.toHaveClass('max-lg:invisible')
    expect(bar).not.toHaveClass('max-lg:opacity-0')
  })
})

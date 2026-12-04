import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LazyMotion, domAnimation } from 'motion/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Contact } from '@/components/contact/Contact'
import { CURSOR_OK_EVENT } from '@/components/cursor/cursorRules'
import { CONTACT } from '@/data/contact'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import type { Language } from '@/i18n/types'

// Mesmo provider do app (LazyMotion strict), como em About.test.tsx
function renderContact(language: Language = 'en') {
  localStorage.setItem('war-language', language)
  return render(
    <LazyMotion features={domAnimation} strict>
      <LanguageProvider>
        <Contact />
      </LanguageProvider>
    </LazyMotion>,
  )
}

// A seção tem duas regiões "status" (e-mail e Discord): esta é a do Discord
const discordStatus = () => within(screen.getByText('war.editor').closest('li')!).getByRole('status')

describe('Contact', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('é a section#contact rotulada pelo título', () => {
    const { container } = renderContact()
    const section = container.querySelector('section#contact')
    expect(section).not.toBeNull()
    expect(screen.getByRole('region', { name: 'Let’s make your next video worth watching.' })).toBe(section)
  })

  it('mostra o e-mail e um link para abrir no app', () => {
    renderContact()
    expect(screen.getByText('guerra.na.edicao@gmail.com')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open in e-mail app' })).toHaveAttribute(
      'href',
      'mailto:guerra.na.edicao@gmail.com',
    )
  })

  it('copia o e-mail, anuncia e volta ao normal depois de 2 segundos', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderContact()
    const button = screen.getByRole('button', { name: 'Copy e-mail' })

    await user.click(button)

    // A cópia é assíncrona: espera o texto do botão mudar
    expect(await screen.findByRole('button', { name: 'E-mail copied' })).toBe(button)
    await expect(navigator.clipboard.readText()).resolves.toBe('guerra.na.edicao@gmail.com')
    expect(button.nextElementSibling).toHaveTextContent('E-mail copied')

    act(() => vi.advanceTimersByTime(2000))

    expect(button).toHaveAccessibleName('Copy e-mail')
    expect(button.nextElementSibling).toBeEmptyDOMElement()
  })

  it('avisa para selecionar o e-mail quando não consegue copiar', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('negado'))
    renderContact()
    const button = screen.getByRole('button', { name: 'Copy e-mail' })

    await user.click(button)

    expect(button.nextElementSibling).toHaveAttribute('role', 'status')
    expect(button.nextElementSibling).toHaveTextContent('Couldn’t copy. Select the e-mail above.')
  })

  it('o Instagram abre em nova aba e avisa isso no nome acessível', () => {
    renderContact()
    const link = screen.getByRole('link', { name: /Instagram/ })
    expect(link).toHaveAttribute('href', 'https://www.instagram.com/war.editor/')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
    expect(link).toHaveAccessibleName(expect.stringContaining('(opens in a new tab)'))

    // O nome começa pela rede; o "Instagram" visível fica fora do link e fora da leitura
    expect(link).toHaveAccessibleName(expect.stringMatching(/^Instagram\s*@war\.editor/))
    expect(screen.getByText('Instagram', { selector: '[aria-hidden="true"]' })).toBeInTheDocument()
  })

  it('copia o usuário do Discord e anuncia "Copied"', async () => {
    const user = userEvent.setup()
    renderContact()

    await user.click(screen.getByRole('button', { name: 'Copy Discord username' }))

    await expect(navigator.clipboard.readText()).resolves.toBe('war.editor')
    expect(discordStatus()).toHaveTextContent('Copied')
  })

  it('volta a mostrar "Copy" depois de 2 segundos', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderContact()

    await user.click(screen.getByRole('button', { name: 'Copy Discord username' }))
    // A cópia é assíncrona: espera o estado "Copied" aparecer
    expect(await screen.findByRole('button', { name: /Copied/ })).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(2000))

    expect(screen.getByRole('button', { name: 'Copy Discord username' })).toHaveTextContent('Copy')
    expect(discordStatus()).toBeEmptyDOMElement()
  })

  it('anima a volta do botão só depois de copiar', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderContact()
    const button = screen.getByRole('button', { name: 'Copy e-mail' })
    expect(button.firstElementChild?.className).not.toContain('animate-')

    await user.click(button)
    await screen.findByRole('button', { name: 'E-mail copied' })
    expect(button.firstElementChild).toHaveClass('motion-safe:animate-copiado')

    act(() => vi.advanceTimersByTime(2000))

    expect(button).toHaveClass('motion-safe:animate-fundo')
    expect(button.firstElementChild).toHaveClass('motion-safe:animate-troca')
  })

  it('mostra o erro quando não consegue copiar', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('negado'))
    renderContact()

    await user.click(screen.getByRole('button', { name: 'Copy Discord username' }))

    expect(discordStatus()).toHaveTextContent('Couldn’t copy. Select the username.')
  })

  it('o cartão tem os 4 cantos "+" escondidos dos leitores de tela (D29)', () => {
    const { container } = renderContact()
    const corners = Array.from(container.querySelectorAll('[aria-hidden="true"]')).filter(
      (el) => el.tagName === 'SPAN' && el.textContent === '+',
    )
    expect(corners).toHaveLength(4)
  })

  describe('cursor da mão (#65)', () => {
    const okEvents = () => {
      const listener = vi.fn()
      window.addEventListener(CURSOR_OK_EVENT, listener)
      return listener
    }

    it('copiar o e-mail com sucesso emite cursor:ok uma vez', async () => {
      const listener = okEvents()
      const user = userEvent.setup()
      renderContact()
      await user.click(screen.getByRole('button', { name: 'Copy e-mail' }))
      await screen.findByRole('button', { name: 'E-mail copied' })
      expect(listener).toHaveBeenCalledTimes(1)
      window.removeEventListener(CURSOR_OK_EVENT, listener)
    })

    it('copiar o Discord com sucesso emite cursor:ok uma vez', async () => {
      const listener = okEvents()
      const user = userEvent.setup()
      renderContact()
      await user.click(screen.getByRole('button', { name: 'Copy Discord username' }))
      await screen.findByRole('button', { name: /Copied/ })
      expect(listener).toHaveBeenCalledTimes(1)
      window.removeEventListener(CURSOR_OK_EVENT, listener)
    })

    it('erro ao copiar não emite cursor:ok', async () => {
      const listener = okEvents()
      const user = userEvent.setup()
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('negado'))
      renderContact()
      await user.click(screen.getByRole('button', { name: 'Copy e-mail' }))
      await user.click(screen.getByRole('button', { name: 'Copy Discord username' }))
      expect(discordStatus()).toHaveTextContent('Couldn’t copy. Select the username.')
      expect(listener).not.toHaveBeenCalled()
      window.removeEventListener(CURSOR_OK_EVENT, listener)
    })

    it('a seção é zona da joia; o e-mail e o Discord são zona do cursor do sistema', () => {
      const { container } = renderContact()
      expect(container.querySelector('section#contact')).toHaveAttribute('data-cursor', 'thumb')
      expect(screen.getByText(CONTACT.email)).toHaveAttribute('data-cursor', 'native')
      expect(screen.getByText(CONTACT.discord)).toHaveAttribute('data-cursor', 'native')
      expect(container.querySelectorAll('[data-cursor]')).toHaveLength(3)
    })

    it('botões e links não têm data-cursor (contam como clicáveis)', () => {
      const { container } = renderContact()
      const clickables = container.querySelectorAll('button, a[href]')
      expect(clickables.length).toBeGreaterThanOrEqual(4) // Copiar e-mail, mailto, Instagram, Copiar Discord
      clickables.forEach((el) => {
        expect(el).not.toHaveAttribute('data-cursor')
        expect(el.closest('[data-cursor="native"]')).toBeNull()
      })
    })
  })

  it('mostra o e-mail uma vez e o link mailto aponta para CONTACT.email (D29)', () => {
    const { container } = renderContact()
    expect(screen.getAllByText(CONTACT.email)).toHaveLength(1)
    const mailto = container.querySelector('a[href^="mailto:"]')
    expect(mailto).toHaveAttribute('href', `mailto:${CONTACT.email}`)
  })
})

import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LazyMotion, domAnimation } from 'motion/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Contact } from '@/components/contact/Contact'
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

  it('o CTA abre o e-mail', () => {
    renderContact()
    expect(screen.getByRole('link', { name: 'Let’s talk' })).toHaveAttribute(
      'href',
      'mailto:guerra.na.edicao@gmail.com',
    )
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
    expect(screen.getByRole('status')).toHaveTextContent('Copied')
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
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('mostra o erro quando não consegue copiar', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('negado'))
    renderContact()

    await user.click(screen.getByRole('button', { name: 'Copy Discord username' }))

    expect(screen.getByRole('status')).toHaveTextContent('Couldn’t copy. Select the username.')
  })
})

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LazyMotion, domAnimation } from 'motion/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Footer } from '@/components/layout/Footer'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import type { Language } from '@/i18n/types'

// Mesmo provider do app (LazyMotion strict), como em Contact.test.tsx
function renderFooter(language: Language = 'en') {
  localStorage.setItem('war-language', language)
  return render(
    <LazyMotion features={domAnimation} strict>
      <LanguageProvider>
        <Footer />
      </LanguageProvider>
    </LazyMotion>,
  )
}

describe('Footer', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.useRealTimers())

  it('mostra a marca e o copyright com o ano atual', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2030-06-15'))
    renderFooter()

    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByText('War Editor')).toBeInTheDocument()
    expect(within(footer).getByText('© 2030 Felipe Guerra')).toBeInTheDocument()
  })

  it('o YouTube abre em nova aba e avisa isso no nome acessível', () => {
    renderFooter()
    const link = screen.getByRole('link', { name: /youtube/i })
    expect(link).toHaveAttribute('href', 'https://www.youtube.com/@War.Editor')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).toHaveAccessibleName(expect.stringContaining('(opens in a new tab)'))
  })

  it('credita quem desenvolveu o site com link para o GitHub', () => {
    renderFooter('pt')
    const link = screen.getByRole('link', { name: /daniykt/ })
    expect(link).toHaveAttribute('href', 'https://github.com/daniykt')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).toHaveAccessibleName(expect.stringContaining('(abre em nova aba)'))
    expect(link.closest('p')).toHaveTextContent('Feito por daniykt')
  })

  it.each([
    ['pt', 'Voltar ao topo'],
    ['en', 'Back to top'],
  ] as const)('a mão e o texto formam um único link para o topo (%s)', (language, name) => {
    renderFooter(language)
    const link = screen.getByRole('link', { name })
    expect(link).toHaveAttribute('href', '#top')

    const hand = link.querySelector('img') as HTMLImageElement
    expect(hand).toHaveAttribute('alt', '')
    expect(hand).toHaveAttribute('width', '45')
    expect(hand).toHaveAttribute('height', '78')
    expect(hand).toHaveClass('[image-rendering:pixelated]', 'motion-safe:group-hover:animate-pulo')
  })

  it('não repete a navegação nem os canais do Contato', () => {
    renderFooter()
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).queryByRole('navigation')).not.toBeInTheDocument()
    expect(within(footer).queryByText(/instagram|discord|@gmail/i)).not.toBeInTheDocument()
    expect(within(footer).getAllByRole('link')).toHaveLength(3) // topo, YouTube e crédito
  })

  it('o idioma do rodapé some no desktop, onde o header já tem', () => {
    renderFooter()
    expect(screen.getByRole('group', { name: 'Language' }).parentElement).toHaveClass('lg:hidden')
  })

  it('troca o idioma e atualiza o aria-pressed dos dois botões', async () => {
    const user = userEvent.setup()
    renderFooter('pt')
    const group = () => screen.getByRole('group', { name: /Idioma|Language/ })
    const button = (name: string) => within(group()).getByRole('button', { name })

    await user.click(button('EN'))
    expect(button('EN')).toHaveAttribute('aria-pressed', 'true')
    expect(button('PT')).toHaveAttribute('aria-pressed', 'false')

    await user.click(button('PT'))
    expect(button('PT')).toHaveAttribute('aria-pressed', 'true')
    expect(button('EN')).toHaveAttribute('aria-pressed', 'false')
  })
})

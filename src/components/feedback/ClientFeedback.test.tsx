import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { ClientFeedback } from '@/components/feedback/ClientFeedback'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import type { Language } from '@/i18n/types'

function renderFeedback(language: Language = 'pt') {
  localStorage.setItem('war-language', language)
  return render(
    <LanguageProvider>
      <ClientFeedback />
    </LanguageProvider>,
  )
}

describe('ClientFeedback', () => {
  beforeEach(() => localStorage.clear())

  it('anuncia o título da seção como heading de nível 2', () => {
    renderFeedback()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Bom trabalho é lembrado. Trabalho confiável é indicado.' }),
    ).toBeInTheDocument()
  })

  it('mostra os 2 depoimentos como figure', () => {
    renderFeedback()
    expect(screen.getAllByRole('figure')).toHaveLength(2)
  })

  it('mostra a foto de cada cliente com texto alternativo no idioma ativo', () => {
    renderFeedback('en')
    expect(screen.getByRole('img', { name: 'Eliel Barcelos’ profile picture' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Edson’s illustrated avatar' })).toBeInTheDocument()
  })

  it('mantém a ordem foto, citação e assinatura nos 2 depoimentos', () => {
    renderFeedback()
    for (const figure of screen.getAllByRole('figure')) {
      expect([...figure.children].map((child) => child.tagName)).toEqual(['IMG', 'BLOCKQUOTE', 'FIGCAPTION'])
    }
  })

  it('marca cada citação como pt-BR em português', () => {
    const { container } = renderFeedback()
    const quotes = container.querySelectorAll('blockquote')
    expect(quotes).toHaveLength(2)
    quotes.forEach((quote) => expect(quote).toHaveAttribute('lang', 'pt-BR'))
  })

  it('marca cada citação como en em inglês', () => {
    const { container } = renderFeedback('en')
    const quotes = container.querySelectorAll('blockquote')
    expect(quotes).toHaveLength(2)
    quotes.forEach((quote) => expect(quote).toHaveAttribute('lang', 'en'))
  })

  it('mostra nome, canal e inscritos dos 2 depoimentos no idioma ativo', () => {
    renderFeedback()
    expect(screen.getByText('Eliel Barcelos')).toBeInTheDocument()
    expect(screen.getByText('Aeroporto')).toBeInTheDocument()
    expect(screen.getByText('196K inscritos')).toBeInTheDocument()
    expect(screen.getByText('Edson')).toBeInTheDocument()
    expect(screen.getByText('Matemática com o Edson')).toBeInTheDocument()
    expect(screen.getByText('40,2K inscritos')).toBeInTheDocument()
  })

  it('não tem links nos depoimentos (sem link para os canais)', () => {
    renderFeedback()
    expect(screen.queryAllByRole('link')).toHaveLength(0)
  })

  it('esconde os 4 cantos decorativos de cada cartão do leitor de tela', () => {
    const { container } = renderFeedback()
    for (const item of container.querySelectorAll('li')) {
      const corners = [...item.querySelectorAll(':scope > span')]
      expect(corners).toHaveLength(4)
      corners.forEach((corner) => expect(corner).toHaveAttribute('aria-hidden', 'true'))
    }
  })

  it('lê o número de inscritos como texto único para leitor de tela', () => {
    renderFeedback('en')
    expect(screen.getByText('196K subscribers')).toHaveClass('sr-only')
    expect(screen.getByText('40.2K subscribers')).toHaveClass('sr-only')
  })
})

import { render, screen, within } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { About } from '@/components/about/About'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import type { Language } from '@/i18n/types'

// Mesmo provider do app (LazyMotion strict), como em LowerThird.test.tsx
function renderAbout(language: Language = 'en') {
  localStorage.setItem('war-language', language)
  return render(
    <LazyMotion features={domAnimation} strict>
      <LanguageProvider>
        <About />
      </LanguageProvider>
    </LazyMotion>,
  )
}

describe('About', () => {
  beforeEach(() => localStorage.clear())

  it('é a section#about rotulada pelo título', () => {
    const { container } = renderAbout()
    const section = container.querySelector('section#about')
    expect(section).not.toBeNull()
    expect(screen.getByRole('region', { name: 'I’m Felipe Guerra.' })).toBe(section)
  })

  it('mostra a foto com o alt, o nome e a função', () => {
    renderAbout()
    expect(screen.getByRole('img', { name: 'Felipe Guerra, video editor' })).toBeInTheDocument()
    expect(screen.getByText('Felipe Guerra')).toBeInTheDocument()
    expect(screen.getByText('Video editor · War Editor')).toBeInTheDocument()
  })

  it('lista as 4 ferramentas na ordem', () => {
    renderAbout()
    const list = screen.getByRole('list', { name: 'Editing tools and skills' })
    const items = within(list).getAllByRole('listitem').map((item) => item.textContent)
    expect(items).toEqual(['Premiere Pro', 'After Effects', 'Motion Design', 'Sound Design'])
  })

  it('as ferramentas reagem ao mouse sem virar controles', () => {
    renderAbout()
    const list = screen.getByRole('list', { name: 'Editing tools and skills' })
    for (const item of within(list).getAllByRole('listitem')) {
      expect(item).toHaveClass('hover:border-accent', 'hover:text-accent')
      expect(item).not.toHaveClass('cursor-pointer', 'lift-pixel')
      // Ícone decorativo: o nome visível é o que o leitor de tela anuncia
      expect(item.querySelector('[aria-hidden="true"]')).not.toBeNull()
    }
    expect(within(list).queryByRole('link')).not.toBeInTheDocument()
    expect(within(list).queryByRole('button')).not.toBeInTheDocument()
  })

  it('Premiere e After Effects usam o arquivo de logo; as outras, o desenho próprio', () => {
    renderAbout()
    const items = within(screen.getByRole('list', { name: 'Editing tools and skills' })).getAllByRole('listitem')
    expect(items.map((item) => item.querySelector('img') !== null)).toEqual([true, true, false, false])
    expect(items[0].querySelector('img')).toHaveAttribute('alt', '')
  })

  it('destaca "detail-first workflow" com a cor de destaque', () => {
    renderAbout()
    expect(screen.getByText('detail-first workflow')).toHaveClass('text-accent')
  })

  it('mostra título e função em português', () => {
    renderAbout('pt')
    expect(screen.getByRole('heading', { level: 2, name: 'Eu sou o Felipe Guerra.' })).toBeInTheDocument()
    expect(screen.getByText('Editor de vídeo · War Editor')).toBeInTheDocument()
  })
})

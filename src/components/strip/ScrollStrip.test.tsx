import { render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { POSES, quantize } from '@/components/strip/poses'
import { ScrollStrip } from '@/components/strip/ScrollStrip'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import type { Language } from '@/i18n/types'

const motion = vi.hoisted(() => ({ reduced: false }))
vi.mock('motion/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('motion/react')>()),
  useReducedMotion: () => motion.reduced,
}))

// Mesmo provider do app (LazyMotion strict)
function renderStrip(language: Language = 'pt') {
  localStorage.setItem('war-language', language)
  return render(
    <LanguageProvider>
      <LazyMotion features={domAnimation} strict>
        <ScrollStrip />
      </LazyMotion>
    </LanguageProvider>,
  )
}

const visualCopies = (container: HTMLElement, text: string) =>
  [...container.querySelectorAll('span, p')].filter((el) => el.textContent?.startsWith(text) && !el.classList.contains('sr-only'))

// Texto que sobra para o leitor de tela: tudo menos o que está em aria-hidden
function readableText(container: HTMLElement) {
  const clone = container.cloneNode(true) as HTMLElement
  clone.querySelectorAll('[aria-hidden="true"]').forEach((el) => el.remove())
  return clone.textContent
}

describe('ScrollStrip', () => {
  beforeEach(() => {
    localStorage.clear()
    motion.reduced = false
  })

  it('o leitor de tela encontra o texto uma vez só, por extenso', () => {
    const { container } = renderStrip('en')
    expect(screen.getByText('Story, pacing and retention')).toHaveClass('sr-only')
    // tirando o que está em aria-hidden, sobra só a leitura por extenso
    expect(readableText(container)).toBe('Story, pacing and retention')
  })

  it('esconde todas as cópias visuais do leitor de tela', () => {
    const { container } = renderStrip('en')
    const copies = visualCopies(container, 'Story · Pacing · Retention')
    expect(copies).toHaveLength(10) // 5 por linha, 2 linhas
    expect(readableText(container)).toBe('Story, pacing and retention')
    copies.forEach((copy) => expect(copy.closest('[aria-hidden="true"]')).not.toBeNull())
  })

  it('não é landmark (sem aria-label)', () => {
    const { container } = renderStrip()
    expect(container.firstElementChild?.tagName).toBe('DIV')
    expect(container.firstElementChild).not.toHaveAttribute('aria-label')
  })

  it('mostra o texto em português', () => {
    const { container } = renderStrip('pt')
    expect(screen.getByText('História, ritmo e retenção')).toHaveClass('sr-only')
    expect(visualCopies(container, 'História · Ritmo · Retenção')).toHaveLength(10)
  })

  it('mostra o texto em inglês', () => {
    const { container } = renderStrip('en')
    expect(visualCopies(container, 'Story · Pacing · Retention')).toHaveLength(10)
  })

  it('anda: as duas linhas usam transform em sentidos opostos', () => {
    const { container } = renderStrip()
    const moving = [...container.querySelectorAll<HTMLElement>('[style*="translate3d"]')]
    expect(moving).toHaveLength(2)
    expect(moving[0].style.transform).toContain('* -1')
    expect(moving[1].style.transform).not.toContain('* -1')
  })

  it('com movimento reduzido: uma cópia, sem linha de contorno, sem transform', () => {
    motion.reduced = true
    const { container } = renderStrip('en')
    const copies = visualCopies(container, 'Story · Pacing · Retention')
    expect(copies).toHaveLength(1)
    expect(copies[0]).toHaveTextContent(/^Story · Pacing · Retention$/) // sem o "·" final
    expect(copies[0]).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('.text-transparent')).toBeNull()
    expect(container.querySelector('[style*="transform"]')).toBeNull()
    expect(readableText(container)).toBe('Story, pacing and retention')
  })
})

describe('quantize', () => {
  it('usa 16 poses', () => {
    expect(POSES).toBe(16)
  })

  it('leva as pontas e o meio para as poses exatas', () => {
    expect(quantize(0)).toBe(0)
    expect(quantize(1)).toBe(1)
    expect(quantize(0.5)).toBe(0.5)
  })

  it('arredonda para a pose mais próxima', () => {
    expect(quantize(0.51)).toBe(0.5)
    // 0.1 * 16 = 1.6 → pose 2
    expect(quantize(0.1)).toBe(2 / 16)
    // 0.09 * 16 = 1.44 → pose 1
    expect(quantize(0.09)).toBe(1 / 16)
  })
})

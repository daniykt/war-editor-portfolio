import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SoundToggle } from '@/components/layout/SoundToggle'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import type { Language } from '@/i18n/types'
import { setSoundEnabled } from '@/lib/sound'

function renderToggle({ fine = true, language = 'pt' as Language } = {}) {
  vi.stubGlobal('matchMedia', () => ({ matches: fine, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  localStorage.setItem('war-language', language)
  return render(
    <LanguageProvider>
      <SoundToggle />
    </LanguageProvider>,
  )
}

describe('SoundToggle', () => {
  afterEach(() => {
    setSoundEnabled(false)
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('começa desligado e salva a escolha ao ligar', async () => {
    renderToggle()
    const button = screen.getByRole('button', { name: 'Som' })
    expect(button).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(button)

    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('war-sound')).toBe('on')
  })

  it('usa o rótulo em inglês', () => {
    renderToggle({ language: 'en' })
    expect(screen.getByRole('button', { name: 'Sound' })).toBeInTheDocument()
  })

  it('não aparece sem mouse', () => {
    renderToggle({ fine: false })
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

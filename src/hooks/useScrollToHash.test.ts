import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useScrollToHash } from '@/hooks/useScrollToHash'

// O jsdom não implementa scrollIntoView: colocamos um falso no protótipo e tiramos depois
const scrollIntoView = vi.fn<(options?: ScrollIntoViewOptions) => void>()

describe('useScrollToHash', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = scrollIntoView
    const section = document.createElement('section')
    section.id = 'contact'
    document.body.append(section)
  })

  afterEach(() => {
    scrollIntoView.mockReset()
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
    document.getElementById('contact')?.remove()
    window.history.replaceState(null, '', '/')
  })

  it('rola sem animação até o elemento do hash', () => {
    window.history.replaceState(null, '', '/#contact')
    renderHook(() => useScrollToHash())

    expect(scrollIntoView).toHaveBeenCalledOnce()
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant' })
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById('contact'))
  })

  it('não faz nada sem hash', () => {
    renderHook(() => useScrollToHash())

    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('não faz nada se nenhum elemento tem o id do hash', () => {
    window.history.replaceState(null, '', '/#nao-existe')
    renderHook(() => useScrollToHash())

    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})

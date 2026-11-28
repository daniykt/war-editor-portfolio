import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// O jsdom não tem IntersectionObserver, que o whileInView do Motion usa.
// Este mock nunca "vê" nada: o componente fica no estado inicial, o que basta
// para testar estrutura e acessibilidade.
class IntersectionObserverMock {
  readonly root = null
  readonly rootMargin = ''
  readonly thresholds: number[] = []
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
vi.stubGlobal('IntersectionObserver', IntersectionObserverMock)

afterEach(() => {
  cleanup()
})

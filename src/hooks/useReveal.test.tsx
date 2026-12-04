import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useReveal } from '@/hooks/useReveal'

let notify: (entries: { target: Element; isIntersecting: boolean }[]) => void
const unobserve = vi.fn()

class IntersectionObserverMock {
  constructor(callback: IntersectionObserverCallback) {
    notify = (entries) => act(() => callback(entries as IntersectionObserverEntry[], this as unknown as IntersectionObserver))
  }
  observe() {}
  unobserve = unobserve
  disconnect() {}
}

function List() {
  const { listRef, delayOf } = useReveal<HTMLUListElement>()
  return (
    <ul ref={listRef}>
      {['a', 'b', 'c'].map((item, i) => (
        <li key={item}>{String(delayOf(i))}</li>
      ))}
    </ul>
  )
}

const delays = () => screen.getAllByRole('listitem').map((item) => item.textContent)

describe('useReveal', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('marca só o que apareceu, em fila pela ordem da lista, uma única vez', () => {
    vi.stubGlobal('IntersectionObserver', IntersectionObserverMock)
    render(<List />)
    expect(delays()).toEqual(['undefined', 'undefined', 'undefined'])

    const [a, b, c] = screen.getAllByRole('listitem')
    notify([
      { target: b, isIntersecting: true },
      { target: a, isIntersecting: true },
      { target: c, isIntersecting: false },
    ])

    expect(delays()).toEqual(['0', '200', 'undefined'])
    expect(unobserve).toHaveBeenCalledTimes(2)
  })

  it('item que recebe foco antes de aparecer é mostrado sem animação e não muda depois', () => {
    vi.stubGlobal('IntersectionObserver', IntersectionObserverMock)
    render(<List />)
    const [a, b] = screen.getAllByRole('listitem')

    act(() => {
      b.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    })
    expect(delays()).toEqual(['undefined', 'null', 'undefined'])

    notify([{ target: a, isIntersecting: true }])
    expect(delays()).toEqual(['0', 'null', 'undefined'])
  })

  it('sem IntersectionObserver mostra tudo', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<List />)
    expect(delays()).toEqual(['0', '0', '0'])
  })
})

import { useEffect, useRef, useState } from 'react'

const STAGGER_MS = 200

// Marca cada filho da lista na primeira vez que aparece na tela.
// Os que aparecem juntos entram em fila. delayOf(i) devolve o atraso, undefined se ainda não apareceu
// ou null se o teclado chegou antes (mostra na hora, sem animação).
export function useReveal<T extends HTMLElement>() {
  const listRef = useRef<T>(null)
  const [delays, setDelays] = useState<Record<number, number | null>>({})
  const supported = typeof IntersectionObserver !== 'undefined'

  useEffect(() => {
    const list = listRef.current
    if (!list || typeof IntersectionObserver === 'undefined') return
    const items = Array.from(list.children)
    const observer = new IntersectionObserver(
      (entries) => {
        const arrived = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => {
            observer.unobserve(entry.target) // uma única vez
            return items.indexOf(entry.target)
          })
          .sort((a, b) => a - b)
        if (arrived.length === 0) return
        setDelays((previous) => ({
          ...previous,
          ...Object.fromEntries(arrived.map((index, order) => [index, order * STAGGER_MS])),
        }))
      },
      // Só conta depois de passar da faixa de baixo da tela, para a entrada ser vista
      { threshold: 0.15, rootMargin: '0px 0px -12% 0px' },
    )
    items.forEach((item) => observer.observe(item))
    // Foco num item ainda oculto: animar a partir do invisível esconderia o foco
    const showFocused = (event: Event) => {
      const index = items.findIndex((item) => item.contains(event.target as Node))
      if (index < 0) return
      observer.unobserve(items[index])
      setDelays((previous) => (previous[index] === undefined ? { ...previous, [index]: null } : previous))
    }
    list.addEventListener('focusin', showFocused)
    return () => {
      list.removeEventListener('focusin', showFocused)
      observer.disconnect()
    }
  }, [])

  const delayOf = (index: number) => (supported ? delays[index] : 0)
  return { listRef, delayOf }
}

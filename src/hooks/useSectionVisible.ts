import { useEffect, useState } from 'react'

// Diz se a seção com esse id está na tela
export function useSectionVisible(id: string) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const section = document.getElementById(id)
    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      // ignora os 25% de baixo: só vale quando a seção já subiu um pouco
      { rootMargin: '0px 0px -25% 0px' },
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [id])

  return visible
}

import { useEffect, useState } from 'react'

// Diz qual das seções está cruzando a faixa de leitura (perto do meio da tela).
// Nenhuma na faixa (Hero, Depoimentos, Footer): devolve null.
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null)
    if (sections.length === 0) return

    const inBand = new Set<string>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target.id)
          else inBand.delete(entry.target.id)
        }
        setActive(ids.find((id) => inBand.has(id)) ?? null)
      },
      // faixa fina entre 40% e 45% da altura da tela
      { rootMargin: '-40% 0px -55% 0px' },
    )

    for (const section of sections) observer.observe(section)
    return () => observer.disconnect()
  }, [ids])

  return active
}

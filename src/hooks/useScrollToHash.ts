import { useLayoutEffect } from 'react'

// Leva direto à seção do hash da URL (ex.: /#contact) ao abrir a página.
// O navegador procura a âncora antes de o React criar as seções, então não acha nada.
export function useScrollToHash() {
  useLayoutEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return

    const target = document.getElementById(id)
    if (!target) return

    // "instant" ignora o scroll-behavior: smooth do CSS: quem abre o link não vê a página deslizar
    target.scrollIntoView({ behavior: 'instant' })
  }, [])
}

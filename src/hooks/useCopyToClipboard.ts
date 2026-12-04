import { useEffect, useRef, useState } from 'react'
import { CURSOR_OK_EVENT } from '@/components/cursor/cursorRules'
import { playSound } from '@/lib/sound'

type CopyStatus = 'idle' | 'copied' | 'error'

// Copia um texto e volta para 'idle' 2 s depois do sucesso
export function useCopyToClipboard(value: string) {
  const [status, setStatus] = useState<CopyStatus>('idle')
  const [copies, setCopies] = useState(0) // quantas cópias deram certo: reinicia a animação do botão
  const timeout = useRef<number | undefined>(undefined)

  // Limpa o temporizador se o componente sair da tela
  useEffect(() => () => window.clearTimeout(timeout.current), [])

  async function copy() {
    window.clearTimeout(timeout.current)
    try {
      await navigator.clipboard.writeText(value)
      setStatus('copied')
      setCopies((total) => total + 1)
      window.dispatchEvent(new Event(CURSOR_OK_EVENT)) // o cursor da mão mostra o OK (#65)
      playSound('copied')
      timeout.current = window.setTimeout(() => setStatus('idle'), 2000)
    } catch {
      setStatus('error')
    }
  }

  // returned: o botão está de volta depois de uma cópia (anima a volta, não a primeira vez na tela)
  return { status, copy, copies, returned: status === 'idle' && copies > 0 }
}

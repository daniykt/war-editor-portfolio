import { useRef, type PointerEvent, type ReactNode } from 'react'

const MAX_TILT_DEG = 6
// Só mouse de verdade e sem pedido de movimento reduzido
const TILT_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function TiltCard({ children }: { children: ReactNode }) {
  const cardRef = useRef<HTMLDivElement>(null)

  // Escreve direto no style para não re-renderizar a cada movimento
  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const card = cardRef.current
    if (!card || event.pointerType !== 'mouse') return
    if (!window.matchMedia?.(TILT_QUERY).matches) return

    // Posição do ponteiro de -1 a 1 em cada eixo, medida no div parado
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const y = ((event.clientY - rect.top) / rect.height) * 2 - 1

    card.style.transform = `perspective(1000px) rotateX(${-y * MAX_TILT_DEG}deg) rotateY(${x * MAX_TILT_DEG}deg)`
    card.style.transitionDuration = '100ms'
    card.style.transitionTimingFunction = 'ease-out'
  }

  // Sem estilos inline, as classes devolvem o card em 4 passos
  function handlePointerLeave() {
    const card = cardRef.current
    if (!card) return
    card.style.transform = ''
    card.style.transitionDuration = ''
    card.style.transitionTimingFunction = ''
  }

  return (
    <div onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
      <div ref={cardRef} className="transition-transform duration-300 ease-[steps(4)]">
        {children}
      </div>
    </div>
  )
}

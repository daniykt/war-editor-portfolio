import { useLayoutEffect, useRef } from 'react'

// Tamanho do bloco em cada passo, do mais grosso ao mais fino
const BLOCKS = [40, 24, 14, 8, 4]
const STEP_MS = 90

type PixelRevealProps = {
  image: HTMLImageElement // capa já carregada, na mesma proporção do card
  onDone: () => void
}

// Entrada da capa do topo: desenha poucos pixels e o navegador amplia sem suavizar
export function PixelReveal({ image, onDone }: PixelRevealProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) {
      onDone()
      return
    }

    let step = 0
    const draw = () => {
      canvas.width = Math.max(1, Math.ceil(canvas.clientWidth / BLOCKS[step]))
      canvas.height = Math.max(1, Math.ceil(canvas.clientHeight / BLOCKS[step]))
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
    }
    draw()

    const timer = setInterval(() => {
      step += 1
      if (step < BLOCKS.length) return draw()
      clearInterval(timer)
      onDone()
    }, STEP_MS)
    return () => clearInterval(timer)
  }, [image, onDone])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-testid="pixel-reveal"
      className="absolute inset-0 size-full [image-rendering:pixelated] group-data-popup-open:invisible"
    />
  )
}

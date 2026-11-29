import cut from '@/assets/hands/cut.png?no-inline'
import move from '@/assets/hands/move.png?no-inline'
import ok from '@/assets/hands/ok.png?no-inline'
import pointSide from '@/assets/hands/point-side.png?no-inline'
import pointUp from '@/assets/hands/point-up.png?no-inline'
import punch from '@/assets/hands/punch.png?no-inline'
import thumbsUp from '@/assets/hands/thumbs-up.png?no-inline'

type Hand = {
  id: string
  src: string
  width: number // tamanho original do sprite, em pixels
  height: number
  angle: number // posição no arco, em graus
}

// Ordem = fluxo de edição: foco, ideia, arrastar, corte, impacto, revisão, entrega
export const HANDS: readonly Hand[] = [
  { id: 'point-side', src: pointSide, width: 82, height: 43, angle: 170 },
  { id: 'point-up', src: pointUp, width: 45, height: 78, angle: 143 },
  { id: 'move', src: move, width: 66, height: 47, angle: 117 },
  { id: 'cut', src: cut, width: 83, height: 61, angle: 90 },
  { id: 'punch', src: punch, width: 57, height: 42, angle: 63 },
  { id: 'ok', src: ok, width: 45, height: 72, angle: 37 },
  { id: 'thumbs-up', src: thumbsUp, width: 57, height: 60, angle: 10 },
]

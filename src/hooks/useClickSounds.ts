import { useEffect } from 'react'
import { useFinePointer } from '@/hooks/useFinePointer'
import { listenClickSounds } from '@/lib/sound'

// Sons de clique só existem com mouse
export function useClickSounds() {
  const fine = useFinePointer()
  useEffect(() => (fine ? listenClickSounds() : undefined), [fine])
}

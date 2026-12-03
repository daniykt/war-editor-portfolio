import { useEffect, useState } from 'react'
import { FINE_POINTER_QUERY } from '@/components/cursor/cursorRules'

// true só quando o aparelho principal é um mouse (ou parecido)
export function useFinePointer() {
  const [fine, setFine] = useState(() => !!window.matchMedia?.(FINE_POINTER_QUERY).matches)
  useEffect(() => {
    const query = window.matchMedia?.(FINE_POINTER_QUERY)
    if (!query?.addEventListener) return
    const onChange = () => setFine(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return fine
}

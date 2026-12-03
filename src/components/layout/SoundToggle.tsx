import { useSyncExternalStore } from 'react'
import { useFinePointer } from '@/hooks/useFinePointer'
import { useTranslation } from '@/i18n/useTranslation'
import { isSoundEnabled, playSound, setSoundEnabled, subscribeSound } from '@/lib/sound'

// Alto-falante em grade de 7x7: corpo + ondas (ligado) ou X (desligado)
const SPEAKER = 'M0 2h2v3H0zM2 1h1v5H2z'
const WAVES = 'M4 2h1v3H4zM6 1h1v5H6z'
const CROSS = 'M4 2h1v1H4zM6 2h1v1H6zM5 3h1v1H5zM4 4h1v1H4zM6 4h1v1H6z'

// Botão do som no header (D31): só aparece com mouse
export function SoundToggle() {
  const fine = useFinePointer()
  const { t } = useTranslation()
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled)
  if (!fine) return null

  function toggle() {
    setSoundEnabled(!enabled)
    playSound('click') // só soa quando acabou de ligar
  }

  return (
    <button
      type="button"
      aria-pressed={enabled}
      onClick={toggle}
      data-sound="none"
      className="group flex h-11 items-center gap-2 text-label text-primary opacity-60 transition-opacity duration-200 ease-[steps(4)] hover:opacity-100 aria-pressed:opacity-100 motion-reduce:transition-none"
    >
      <svg aria-hidden="true" width={21} height={21} viewBox="0 0 7 7" shapeRendering="crispEdges" className="fill-current">
        <path d={SPEAKER + (enabled ? WAVES : CROSS)} />
      </svg>
      <span className="underline decoration-2 decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-200 ease-[steps(4)] group-hover:decoration-primary/50 group-aria-pressed:decoration-primary motion-reduce:transition-none">
        {t('nav.sound')}
      </span>
    </button>
  )
}

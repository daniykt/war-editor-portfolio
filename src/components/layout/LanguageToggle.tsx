import { Fragment } from 'react'
import { flushSync } from 'react-dom'
import type { Language } from '@/i18n/types'
import { useTranslation } from '@/i18n/useTranslation'

const options: Language[] = ['pt', 'en']

export function LanguageToggle() {
  const { t, language, setLanguage } = useTranslation()

  function changeLanguage(next: Language) {
    if (next === language) return

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || !document.startViewTransition) {
      setLanguage(next)
      return
    }

    // flushSync: o DOM precisa estar atualizado dentro do callback para o navegador capturar o estado novo
    document.startViewTransition(() => flushSync(() => setLanguage(next)))
  }

  return (
    <div role="group" aria-label={t('nav.language')} className="flex items-center gap-1 text-label text-primary">
      {options.map((option, index) => (
        <Fragment key={option}>
          {index > 0 && <span aria-hidden="true">|</span>}
          <button
            type="button"
            aria-pressed={language === option}
            onClick={() => changeLanguage(option)}
            className="h-11 min-w-11 opacity-60 aria-pressed:underline aria-pressed:underline-offset-4 aria-pressed:opacity-100"
          >
            {option.toUpperCase()}
          </button>
        </Fragment>
      ))}
    </div>
  )
}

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
            className="h-11 min-w-11 underline decoration-2 decoration-transparent underline-offset-4 opacity-60 transition-[text-decoration-color,opacity] duration-200 ease-[steps(4)] hover:opacity-100 hover:decoration-primary/50 aria-pressed:opacity-100 aria-pressed:decoration-primary motion-reduce:transition-none"
          >
            {option.toUpperCase()}
          </button>
        </Fragment>
      ))}
    </div>
  )
}

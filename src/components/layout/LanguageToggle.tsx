import { Fragment } from 'react'
import type { Language } from '@/i18n/types'
import { useTranslation } from '@/i18n/useTranslation'

const options: Language[] = ['pt', 'en']

export function LanguageToggle() {
  const { t, language, setLanguage } = useTranslation()

  return (
    <div role="group" aria-label={t('nav.language')} className="flex items-center gap-1 text-label text-primary">
      {options.map((option, index) => (
        <Fragment key={option}>
          {index > 0 && <span aria-hidden="true">|</span>}
          <button
            type="button"
            aria-pressed={language === option}
            onClick={() => setLanguage(option)}
            className="h-11 min-w-11 opacity-60 aria-pressed:underline aria-pressed:underline-offset-4 aria-pressed:opacity-100"
          >
            {option.toUpperCase()}
          </button>
        </Fragment>
      ))}
    </div>
  )
}

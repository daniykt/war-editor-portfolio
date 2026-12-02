import { ChapterTitle } from '@/components/chapter/ChapterTitle'
import { testimonials } from '@/data/testimonials'
import { useTranslation } from '@/i18n/useTranslation'

// D28: cantos "+" da moldura (mesmo vocabulário do Contato, D29)
const corners = [
  '-top-2.5 -left-2.5',
  '-top-2.5 -right-2.5',
  '-bottom-2.5 -left-2.5',
  '-right-2.5 -bottom-2.5',
]

export function ClientFeedback() {
  const { t } = useTranslation()
  const quoteLang = t('testimonials.quoteLang')

  return (
    <section id="feedback" aria-labelledby="feedback-title" className="container-page pt-24 md:pt-40">
      <ChapterTitle
        id="feedback-title"
        number={3}
        eyebrow={t('sections.feedback.eyebrow')}
        title={t('sections.feedback.title')}
      />

      <ul className="mt-8 grid gap-7 md:mt-18 md:gap-8 lg:grid-cols-2">
        {testimonials.map((item) => (
          <li key={item.id} className="relative">
            {corners.map((position) => (
              <span
                key={position}
                aria-hidden="true"
                className={`pointer-events-none absolute flex size-4.5 items-center justify-center bg-bg text-xl/none text-primary ${position}`}
              >
                +
              </span>
            ))}
            <figure className="grid h-full grid-cols-[7.5rem_minmax(0,1fr)] content-start gap-x-4 gap-y-5 border border-primary/70 px-5 py-6 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6 md:gap-y-6 md:p-8">
              <img
                src={item.photo}
                alt={t(item.photoAltKey)}
                width={400}
                height={400}
                loading="lazy"
                decoding="async"
                className="col-start-1 row-start-1 size-30 border border-primary object-cover md:size-40"
              />
              <blockquote lang={quoteLang} className="col-span-2 row-start-2 border-t border-primary/40 pt-5">
                <p className="text-quote text-text">{t(item.quoteKey)}</p>
                <p className="mt-3 text-label text-accent">{t(item.recommendationKey)}</p>
              </blockquote>
              <figcaption className="col-start-2 row-start-1 flex flex-col items-start justify-end gap-2.5 md:flex-row md:items-end md:justify-between md:gap-4">
                <div className="min-w-0">
                  <p className="text-subtitle text-text">{item.name}</p>
                  <p className="mt-0.5 text-label text-primary">{item.channel}</p>
                </div>
                <p className="shrink-0 text-primary md:text-right">
                  <span className="sr-only">{`${t(item.subscribersKey)} ${t('testimonials.unit')}`}</span>
                  <span aria-hidden="true" className="block font-display text-[2.75rem]/none md:text-[3.25rem]/none">
                    {t(item.subscribersKey)}
                  </span>
                  <span aria-hidden="true" className="mt-1 block text-label">
                    {t('testimonials.unit')}
                  </span>
                </p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}

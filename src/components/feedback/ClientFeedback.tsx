import { ChapterTitle } from '@/components/chapter/ChapterTitle'
import { LowerThird } from '@/components/lower-third/LowerThird'
import { testimonials } from '@/data/testimonials'
import { useTranslation } from '@/i18n/useTranslation'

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

      <ul className="mt-8 flex flex-col gap-16 md:mt-18 md:gap-20">
        {testimonials.map((item) => (
          <li key={item.id}>
            <figure className="md:grid md:grid-cols-[auto_minmax(0,1fr)] md:items-start md:gap-x-8 lg:max-w-244 lg:gap-x-12">
              <img
                src={item.photo}
                alt={t(item.photoAltKey)}
                width={400}
                height={400}
                loading="lazy"
                decoding="async"
                className="mb-5 size-30 border border-primary object-cover md:row-span-2 md:mb-0 lg:size-40"
              />
              <blockquote lang={quoteLang}>
                <p className="max-w-3xl text-quote text-text">{t(item.quoteKey)}</p>
                <p className="mt-3 text-label text-accent">{t(item.recommendationKey)}</p>
              </blockquote>
              <figcaption className="mt-8">
                <LowerThird
                  name={item.name}
                  detail={item.channel}
                  stat={{ value: t(item.subscribersKey), unit: t('testimonials.unit') }}
                />
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}

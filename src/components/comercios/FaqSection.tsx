import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { useLanguage } from '../../context/LanguageContext';
import { content, demoLink, Lang } from '../../content/comercios';

const FaqSection: React.FC = () => {
  const { language } = useLanguage();
  const lang: Lang = language === 'en' ? 'en' : 'es';
  const t = content[lang].faq;

  return (
    <section id="preguntas" className="bg-cemento-claro py-20 md:py-28 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4">
          <h2 className="text-brand-dark font-extrabold text-4xl md:text-5xl leading-[1.05] tracking-[-0.015em] [font-stretch:115%]">{t.title}</h2>
          <p className="mt-5 text-lg text-brand-dark/75">{t.intro}</p>
        </div>
        <div className="lg:col-span-8">
          <div className="border-t-2 border-brand-dark">
            {t.items.map(([q, a]) => (
              <details key={q} className="group border-b border-brand-dark/15">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold text-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal [&::-webkit-details-marker]:hidden">
                  {q}
                  <FontAwesomeIcon icon={faPlus} className="shrink-0 text-brand-teal transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" />
                </summary>
                <p className="pb-6 pr-10 text-brand-dark/80 leading-relaxed max-w-[62ch]">{a}</p>
              </details>
            ))}
          </div>

          <div className="mt-14 rounded-xl bg-brand-teal text-white p-8 md:p-10 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <div className="flex-1">
              <p className="font-extrabold text-2xl md:text-3xl [font-stretch:112%]">{t.ctaTitle}</p>
              <p className="mt-3 text-white/80 leading-relaxed">{t.ctaText}</p>
            </div>
            <a
              href={demoLink(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-3 rounded-md bg-brand-orange px-6 py-4 font-semibold text-brand-dark hover:bg-[#ff8a14] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
            >
              <FontAwesomeIcon icon={faWhatsapp} className="text-xl" />
              {t.cta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;

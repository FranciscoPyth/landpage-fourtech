import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { content, Lang } from '../../content/comercios';

/** Comparación en forma de planilla: lo que hoy se hace a mano contra lo que hace el sistema. */
const PainSection: React.FC = () => {
  const { language } = useLanguage();
  const lang: Lang = language === 'en' ? 'en' : 'es';
  const t = content[lang].pain;

  return (
    <section className="bg-cemento-claro py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="max-w-3xl">
          <h2 className="text-brand-dark font-extrabold text-4xl md:text-5xl leading-[1.05] tracking-[-0.015em] [font-stretch:115%]">
            {t.title}
          </h2>
          <p className="mt-5 text-lg text-brand-dark/75 leading-relaxed">{t.intro}</p>
        </div>

        <div className="mt-14" role="table" aria-label={t.title}>
          <div role="row" className="hidden md:grid grid-cols-2 gap-10 pb-3 border-b-2 border-brand-dark text-sm font-semibold text-brand-dark">
            <span role="columnheader">{t.today}</span>
            <span role="columnheader" className="text-brand-teal">{t.after}</span>
          </div>
          {t.rows.map(([today, after]) => (
            <div role="row" key={today} className="grid md:grid-cols-2 gap-3 md:gap-10 py-6 border-b border-brand-dark/15">
              <div role="cell">
                <span className="md:hidden block text-xs font-semibold text-brand-dark/50 mb-1">{t.today}</span>
                <p className="text-lg text-brand-dark/65 line-through decoration-brand-dark/30">{today}</p>
              </div>
              <div role="cell">
                <span className="md:hidden block text-xs font-semibold text-brand-teal mb-1">{t.after}</span>
                <p className="text-lg font-semibold text-brand-dark">{after}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PainSection;

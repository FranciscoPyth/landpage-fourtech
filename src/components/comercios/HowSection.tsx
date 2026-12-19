import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { content, Lang } from '../../content/comercios';

/** Video de la demo y los pasos reales para empezar (es una secuencia, por eso va numerada). */
const HowSection: React.FC = () => {
  const { language } = useLanguage();
  const lang: Lang = language === 'en' ? 'en' : 'es';
  const t = content[lang].how;

  return (
    <section id="como-trabajamos" className="bg-brand-dark text-white py-20 md:py-28 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="max-w-3xl">
          <h2 className="font-extrabold text-4xl md:text-5xl leading-[1.05] tracking-[-0.015em] [font-stretch:115%]">{t.title}</h2>
          <p className="mt-5 text-lg text-white/75 leading-relaxed">{t.intro}</p>
        </div>

        <div className="mt-12 rounded-xl overflow-hidden ring-1 ring-white/15 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] bg-black">
          <video
            className="w-full aspect-video"
            src="/video/demo-sistema-gestion.mp4"
            poster="/video/demo-poster.jpg"
            controls
            playsInline
            preload="none"
          />
        </div>

        <h3 className="mt-20 font-bold text-2xl [font-stretch:110%]">{t.stepsTitle}</h3>
        <ol className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {t.steps.map(([title, text], i) => (
            <li key={title} className="border-t border-white/25 pt-5">
              <span className="block font-extrabold text-5xl text-white/25 [font-stretch:125%] tabular-nums" aria-hidden="true">
                {i + 1}
              </span>
              <p className="mt-3 font-semibold text-lg">{title}</p>
              <p className="mt-2 text-white/70 leading-relaxed">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowSection;

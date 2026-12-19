import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faCirclePlay } from '@fortawesome/free-solid-svg-icons';
import { useLanguage } from '../../context/LanguageContext';
import { content, demoLink, Lang } from '../../content/comercios';
import RemitoDemo from './RemitoDemo';

const Hero: React.FC = () => {
  const { language } = useLanguage();
  const lang: Lang = language === 'en' ? 'en' : 'es';
  const t = content[lang].hero;

  return (
    <section id="home" className="bg-cemento pt-32 pb-20 md:pt-40 md:pb-28">
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid lg:grid-cols-12 gap-14 lg:gap-10 items-center">
        <div className="lg:col-span-7">
          <h1 className="text-brand-dark font-extrabold text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-[4.6rem] tracking-[-0.02em] [font-stretch:118%] max-w-[13ch]">
            {t.title}
          </h1>
          <p className="mt-7 text-lg md:text-xl leading-relaxed text-brand-dark/80 max-w-[38rem]">{t.subtitle}</p>
          <div className="mt-9 flex flex-col sm:flex-row gap-3">
            <a
              href={demoLink(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 rounded-md bg-brand-orange px-6 py-4 font-semibold text-brand-dark shadow-[0_10px_24px_-12px_rgba(255,153,50,0.9)] hover:bg-[#ff8a14] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-dark transition-colors"
            >
              <FontAwesomeIcon icon={faWhatsapp} className="text-xl" />
              {t.primary}
            </a>
            <a
              href="#como-trabajamos"
              className="inline-flex items-center justify-center gap-3 rounded-md px-6 py-4 font-semibold text-brand-dark ring-1 ring-brand-dark/25 hover:bg-white/60 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-dark transition-colors"
            >
              <FontAwesomeIcon icon={faCirclePlay} className="text-xl text-brand-teal" />
              {t.secondary}
            </a>
          </div>
          <p className="mt-8 text-sm text-brand-dark/70 max-w-[36rem]">{t.proof}</p>
        </div>
        <div className="lg:col-span-5">
          <RemitoDemo lang={lang} />
          <p className="mt-6 text-sm text-brand-dark/70 text-center lg:text-left">{t.caption}</p>
        </div>
      </div>
    </section>
  );
};

export default Hero;

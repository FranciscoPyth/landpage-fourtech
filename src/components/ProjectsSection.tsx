import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faCheck, faPlay } from '@fortawesome/free-solid-svg-icons';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations';

/**
 * Marcas y productos que usan nuestros sistemas. Todos los logos van en un solo color
 * (siluetas en /marcas), como una tira de prensa. MesaYa todavía no tiene logo: va escrito.
 */
const brands: { name: string; render: () => React.ReactNode }[] = [
  { name: 'Cloro Super', render: () => <img src="/marcas/cloro.png" alt="Cloro Super" className="h-9 md:h-11 w-auto" /> },
  { name: 'Drive Lubricentro', render: () => <img src="/marcas/drive.png" alt="Drive Lubricentro" className="h-10 md:h-12 w-auto" /> },
  { name: 'Consultores Industriales', render: () => <img src="/marcas/consultores.png" alt="Consultores Industriales" className="h-9 md:h-11 w-auto" /> },
  {
    name: 'MesaYa',
    render: () => <span className="text-[1.65rem] md:text-[2rem] font-bold tracking-tighter leading-none text-black">MesaYa</span>,
  },
  { name: 'Cuocere', render: () => <img src="/marcas/cuocere.svg" alt="Cuocere" className="h-5 md:h-6 w-auto" /> },
  {
    name: 'KioscoIA',
    render: () => (
      <span className="flex items-center gap-2.5 text-black">
        <img src="/marcas/kioscoia-icono.svg" alt="" className="h-8 md:h-9 w-auto brightness-0" />
        <span className="font-serif text-[1.65rem] md:text-[1.9rem] leading-none tracking-tight">
          Kiosco <em className="italic">IA</em>
        </span>
      </span>
    ),
  },
];

/** Una fila de logos que se desliza sin fin. Con "reducir movimiento" queda quieta. */
const BrandRow: React.FC<{ items: typeof brands; reverse?: boolean; duration: number }> = ({ items, reverse = false, duration }) => {
  const reduce = useReducedMotion();
  return (
    <div
      className="flex overflow-hidden"
      style={{
        maskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
      }}
    >
      <motion.div
        animate={reduce ? undefined : { x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }}
        transition={{ repeat: Infinity, duration, ease: 'linear' }}
        className="flex min-w-max items-center"
      >
        {[0, 1, 2, 3].map((copy) => (
          <div key={copy} className="flex items-center gap-16 md:gap-24 pr-16 md:pr-24" aria-hidden={copy > 0}>
            {items.map((b) => (
              <div key={b.name} title={b.name} className="flex h-14 items-center opacity-40 hover:opacity-80 transition-opacity duration-300">
                {b.render()}
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
};

/** Video en una ventana de navegador: se carga recién cuando la persona toca "play". */
const DemoVideo: React.FC<{ label: string; play: string }> = ({ label, play }) => {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="rounded-3xl bg-white shadow-[0_30px_80px_-30px_rgba(15,23,42,0.45)] ring-1 ring-slate-200 overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="mx-auto rounded-full bg-white px-4 py-1 text-xs font-medium text-slate-500 ring-1 ring-slate-200">{label}</span>
        <span className="w-[3.25rem]" aria-hidden="true" />
      </div>
      <div className="relative aspect-video bg-neutral-950">
        {playing ? (
          <video className="absolute inset-0 h-full w-full" src="/video/demo-sistema-gestion.mp4" controls autoPlay playsInline />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 w-full" aria-label={play}>
            <img src="/video/demo-poster.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-x-0 bottom-[14%] flex justify-center">
              <span className="inline-flex items-center gap-3 rounded-[1.15rem] px-7 py-4 text-base md:text-lg font-semibold text-white bg-white/10 backdrop-blur-md border border-white/25 shadow-lg transition-all duration-300 group-hover:bg-white/20 group-hover:-translate-y-0.5 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-white">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-orange text-white">
                  <FontAwesomeIcon icon={faPlay} className="ml-0.5 text-sm" />
                </span>
                {play}
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
};


const ProjectsSection: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <section id="projects" className="py-24 md:py-32 bg-white relative overflow-x-clip">
      <div className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-sm font-bold text-brand-orange uppercase tracking-wider mb-3">{t.projects.eyebrow}</h3>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-neutral-900 to-neutral-700/80 pb-2">
              {t.projects.title}
            </h2>
            <p className="mt-5 text-lg text-slate-600">{t.projects.description}</p>
          </div>
        </div>

        <div className="mt-14 md:mt-16 space-y-6 md:space-y-8">
          <BrandRow items={brands} duration={40} />
          <BrandRow items={[...brands.slice(3), ...brands.slice(0, 3)]} reverse duration={46} />
        </div>

        <div className="max-w-7xl mx-auto px-4">
          <div className="mt-20 md:mt-24 max-w-5xl mx-auto">
            <DemoVideo label={t.projects.videoLabel} play={t.projects.videoPlay} />
            <ul className="mt-8 grid sm:grid-cols-2 gap-x-10 gap-y-3 max-w-4xl mx-auto">
              {t.projects.videoPoints.map((point: string) => (
                <li key={point} className="flex items-start gap-3 text-slate-700">
                  <FontAwesomeIcon icon={faCheck} className="text-brand-orange mt-1 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-20 flex flex-col sm:flex-row items-center justify-center gap-5 text-center">
            <p className="text-2xl md:text-3xl font-bold tracking-tighter text-slate-900">{t.projects.ctaTitle}</p>
            <a
              href="#contact"
              className="group inline-flex items-center gap-3 rounded-[1.15rem] px-7 py-4 font-semibold text-slate-900 bg-white/80 backdrop-blur-md border border-slate-200 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.25)] hover:shadow-[0_16px_40px_-12px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 transition-all"
            >
              {t.projects.ctaButton}
              <FontAwesomeIcon icon={faArrowRight} className="text-brand-orange transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;

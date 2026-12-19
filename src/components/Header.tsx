import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faXmark } from '@fortawesome/free-solid-svg-icons';
import { useLanguage } from '../context/LanguageContext';
import { content, demoLink, Lang } from '../content/comercios';

// El encabezado es siempre sólido y claro: el anterior era blanco sobre blanco y el logo no se veía.
const Header: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { language, setLanguage } = useLanguage();
  const lang: Lang = language === 'en' ? 'en' : 'es';
  const t = content[lang].nav;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const items = [
    { id: 'projects', label: t.work },
    { id: 'como-trabajamos', label: t.how },
    { id: 'preguntas', label: t.faq },
    { id: 'contact', label: t.contact },
  ];

  const go = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setOpen(false);
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 72, behavior: 'smooth' });
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 bg-cemento/95 backdrop-blur transition-shadow ${scrolled ? 'shadow-[0_1px_0_rgba(23,43,54,0.12)]' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-[72px] flex items-center justify-between gap-6">
        <a href="#home" onClick={(e) => go(e, 'home')} className="shrink-0" aria-label="Fourtech, inicio">
          <img src="/logo-fourtech-oscuro.png" alt="Fourtech" className="h-9 w-auto" />
        </a>

        <nav className="hidden md:flex items-center gap-8" aria-label="Principal">
          {items.map((i) => (
            <a
              key={i.id}
              href={`#${i.id}`}
              onClick={(e) => go(e, i.id)}
              className="font-medium text-brand-dark/80 hover:text-brand-dark underline-offset-8 hover:underline decoration-2 decoration-brand-orange focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-teal"
            >
              {i.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setLanguage(language === 'en' ? 'es' : 'en')}
            className="rounded-md px-3 py-2 text-sm font-semibold text-brand-dark ring-1 ring-brand-dark/20 hover:bg-white/60"
            aria-label={lang === 'es' ? 'Switch to English' : 'Cambiar a español'}
          >
            {lang === 'es' ? 'EN' : 'ES'}
          </button>
          <a
            href={demoLink(lang)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex rounded-md bg-brand-dark px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange"
          >
            {t.cta}
          </a>
          <button
            onClick={() => setOpen((o) => !o)}
            className="md:hidden p-2 text-brand-dark"
            aria-expanded={open}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          >
            <FontAwesomeIcon icon={open ? faXmark : faBars} className="text-2xl" />
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden border-t border-brand-dark/10 bg-cemento px-4 pb-6" aria-label="Principal">
          {items.map((i) => (
            <a key={i.id} href={`#${i.id}`} onClick={(e) => go(e, i.id)} className="block py-4 text-xl font-semibold text-brand-dark border-b border-brand-dark/10">
              {i.label}
            </a>
          ))}
          <a
            href={demoLink(lang)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex justify-center rounded-md bg-brand-orange px-4 py-4 font-semibold text-brand-dark"
          >
            {t.cta}
          </a>
        </nav>
      )}
    </header>
  );
};

export default Header;

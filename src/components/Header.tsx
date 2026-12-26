import React from 'react';
import { contenido } from '../contenido/landing';
import { useLanguage } from '../context/LanguageContext';
import { linkDemo } from '../local/recorrido';
import { LogoPalabra } from './Logo';

/** Sin barra propia: flota sobre la foto y toma la tinta del momento del día (html[data-luz]). */
const Header: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const t = contenido[language].nav;
  return (
    <header className="cabecera">
      <a href="#contenido" className="saltar">{t.saltar}</a>
      <a href="/" aria-label="Fourtech" className="py-1.5 md:py-0"><LogoPalabra className="h-8 w-auto md:h-10" /></a>
      <div className="flex items-center gap-1 md:gap-3">
        <button type="button" onClick={() => setLanguage(language === 'es' ? 'en' : 'es')} aria-label={t.idioma} className="idioma min-h-[2.75rem] px-3 text-base font-semibold hover:underline hover:underline-offset-4">
          {language === 'es' ? 'EN' : 'ES'}
        </button>
        <a href={linkDemo(language)} target="_blank" rel="noopener noreferrer" className="boton !min-h-[2.75rem] !px-5">{t.pedir}</a>
      </div>
    </header>
  );
};

export default Header;

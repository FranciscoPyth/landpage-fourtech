import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLinkedinIn } from '@fortawesome/free-brands-svg-icons';
import { contenido } from '../contenido/landing';
import { useLanguage } from '../context/LanguageContext';

/** Va adentro de la última escena, sobre la foto: no agrega una franja al final de la página. */
const Pie: React.FC = () => {
  const { language } = useLanguage();
  return (
    <footer className="pie">
      <p>© {new Date().getFullYear()} {contenido[language].pie}</p>
      <a href="https://ar.linkedin.com/company/4techit" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="grid h-11 w-11 place-items-center text-xl">
        <FontAwesomeIcon icon={faLinkedinIn} />
      </a>
    </footer>
  );
};

export default Pie;

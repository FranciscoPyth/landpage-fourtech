import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { contenido } from '../contenido/landing';
import { useLanguage } from '../context/LanguageContext';
import { RUBROS, linkDemo } from '../local/recorrido';
import type { Rubro } from '../local/recorrido';

/** Se elige el rubro, el local cambia y el botón ya sale con ese pedido escrito. */
const Rubros: React.FC<{ rubro: Rubro; elegir: (r: Rubro, x: number, y: number) => void }> = ({ rubro, elegir }) => {
  const { language } = useLanguage();
  const t = contenido[language].rubro;
  const actual = t.opciones[rubro];
  return (
    <>
      <div role="group" aria-label={t.elegir} className="rubros">
        {RUBROS.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={r === rubro}
            onClick={(e) => {
              const c = e.currentTarget.getBoundingClientRect();
              elegir(r, c.left + c.width / 2, c.top + c.height / 2);
            }}
          >
            {t.opciones[r].nombre}
          </button>
        ))}
      </div>
      <p className="bajada" aria-live="polite">{actual.linea}</p>
      <a href={linkDemo(language, actual.negocio)} target="_blank" rel="noopener noreferrer" className="boton">
        <FontAwesomeIcon icon={faWhatsapp} className="text-xl" />
        {actual.boton}
      </a>
    </>
  );
};

export default Rubros;

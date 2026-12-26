import React from 'react';
import { contenido } from '../contenido/landing';
import { useLanguage } from '../context/LanguageContext';

/** Una habilidad por cada pieza del local desarmado, de la vereda al techo. */
const Equipo: React.FC<{ quieta: boolean }> = ({ quieta }) => {
  const { language } = useLanguage();
  return (
    <>
      <ul className="piezas">
        {contenido[language].equipo.habilidades.map((h, i) => (
          <li key={i} className="pieza">
            <strong>{h.nombre}</strong>
            <span>{h.linea}</span>
          </li>
        ))}
      </ul>
      {quieta && <img className="desarmado" src="/local/fijas/desarmado.avif" alt="" width={1260} height={1410} loading="lazy" />}
    </>
  );
};

export default Equipo;

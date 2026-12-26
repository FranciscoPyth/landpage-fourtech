import React from 'react';
import { contenido } from '../contenido/landing';
import { useLanguage } from '../context/LanguageContext';
import { CENTROS_CALLE } from '../local/recorrido';

/** La pantalla de cada sistema, en el orden de la calle. Un bloque entero de cada uno, con datos de ejemplo. */
const PANTALLAS = ['cloro', 'drive', 'mesaya', 'cuocere', 'kioscoia', 'consultores'];

/** El nombre y el sistema de cada negocio, debajo de su local. La foto la dibuja la película; sin película, va acá. */
const Calle: React.FC<{ quieta: boolean }> = ({ quieta }) => {
  const { language } = useLanguage();
  const t = contenido[language].calle;
  const nombres = (
    <ul className="calle">
      {t.clientes.map((c, i) => (
        <li key={c.nombre} style={{ left: `${CENTROS_CALLE[i] * 100}%` }}>
          <img className="pantalla" src={`/local/pantallas/${PANTALLAS[i]}.avif`} alt={`${t.pantalla} ${c.nombre}`} width={640} height={900} loading="lazy" />
          {c.web ? (
            // Todo el local es el enlace, no solo el nombre.
            <a href={c.web} target="_blank" rel="noopener noreferrer" aria-label={`${c.nombre}: ${c.linea} (${t.abre})`}>
              <strong translate="no">
                {c.nombre}
                <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M2.5 9.5l7-7M4 2.5h5.5V8" /></svg>
              </strong>
              <span>{c.linea}</span>
            </a>
          ) : (
            <>
              <strong translate="no">{c.nombre}</strong>
              <span>{c.linea}</span>
            </>
          )}
        </li>
      ))}
    </ul>
  );
  if (!quieta) return <div>{nombres}</div>;
  return (
    <div className="calle-quieta" tabIndex={0} role="region" aria-label={t.bajada}>
      <div>
        <img src="/local/fijas/calle-chico.avif" alt="" width={2800} height={631} loading="lazy" />
        {nombres}
      </div>
    </div>
  );
};

export default Calle;

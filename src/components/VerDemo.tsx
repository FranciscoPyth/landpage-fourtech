import React, { useRef, useState } from 'react';
import { contenido } from '../contenido/landing';
import { useLanguage } from '../context/LanguageContext';

/** El video de 2 minutos, en una ventana encima de la página. */
const VerDemo: React.FC = () => {
  const { language } = useLanguage();
  const t = contenido[language];
  const ventana = useRef<HTMLDialogElement>(null);
  const [abierto, setAbierto] = useState(false);

  const abrir = () => {
    setAbierto(true);
    ventana.current!.showModal();
  };

  return (
    <>
      <button type="button" onClick={abrir} className="boton">
        <svg viewBox="0 0 12 14" className="h-3.5 w-3" fill="currentColor" aria-hidden="true"><path d="M0 0l12 7-12 7z" /></svg>
        {t.ver}
      </button>
      <dialog
        ref={ventana}
        className="video"
        aria-label={t.ver}
        onClose={() => setAbierto(false)}
        onClick={(e) => e.target === ventana.current && ventana.current.close()}
      >
        {abierto && <video src="/video/demo-sistema-gestion.mp4" poster="/video/demo-poster.jpg" controls autoPlay playsInline />}
        <button type="button" onClick={() => ventana.current!.close()} aria-label={t.cerrar} className="video-cerrar">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </button>
      </dialog>
    </>
  );
};

export default VerDemo;

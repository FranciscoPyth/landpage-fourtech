import React from 'react';

interface Props {
  /** Lugar en el día: 0 es la portada. */
  n: number;
  titulo: string[];
  bajada?: string;
  /** Sin película, cada momento lleva su propia foto de fondo. */
  foto?: string;
  /** Lo que no va con el texto: los nombres de la calle y de las piezas. */
  aparte?: React.ReactNode;
  children?: React.ReactNode;
}

export const Foto: React.FC<{ nombre: string }> = ({ nombre }) => (
  <picture>
    <source media="(min-aspect-ratio: 6/5)" srcSet={`/local/fijas/${nombre}-grande.avif`} type="image/avif" />
    <img className="foto" src={`/local/fijas/${nombre}-chico.avif`} alt="" onError={(e) => { e.currentTarget.hidden = true; }} />
  </picture>
);

const Momento: React.FC<Props> = ({ n, titulo, bajada, foto, aparte, children }) => {
  const Titulo = n ? 'h2' : 'h1';
  return (
    <section className="momento" data-n={n} data-foto={foto}>
      {foto && <Foto nombre={foto} />}
      <Titulo className={titulo.length > 1 ? 'titular' : 'titular titular-solo'} aria-label={titulo.join(' ')}>
        {titulo.map((l, i) => (
          // Por posición: al cambiar de idioma tiene que quedar el mismo elemento, que es el que mueve la película.
          <span key={i} className="linea" aria-hidden="true">
            <span className="sube"><span style={{ animationDelay: `${0.1 + i * 0.08}s` }}>{l}</span></span>
          </span>
        ))}
      </Titulo>
      <div className="aparece">
        {bajada && <p className="bajada">{bajada}</p>}
        {children}
      </div>
      {aparte}
    </section>
  );
};

export default Momento;

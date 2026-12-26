import React, { useLayoutEffect, useRef, useState } from 'react';
import { contenido } from '../contenido/landing';
import { useLanguage } from '../context/LanguageContext';
import { ScrollTrigger, gsap, useGSAP } from '../gsap';
import { FIJAS, FONDO, PELICULA, Pelicula } from '../local/pelicula';
import type { Ola } from '../local/pelicula';
import { guardarMovimiento, ofreceQuieto, quiereQuieto } from '../local/movimiento';
import { escucharPasos } from '../local/pasos';
import { MOMENTOS, PASEO_CALLE, RUBROS, cambioEn, frenoPara, lugarCalle, piezasEn, proximoFreno, seguir } from '../local/recorrido';
import type { Rubro } from '../local/recorrido';
import Calle from './Calle';
import Equipo from './Equipo';
import Header from './Header';
import Momento, { Foto } from './Momento';
import Pie from './Pie';
import Rubros from './Rubros';
import VerDemo from './VerDemo';

const FOTO: Record<Rubro, string> = { ferreteria: 'ferreteria', kiosco: 'kiosco', lubricentro: 'lubricentro', resto: 'resto', otro: 'otro' };
/** Color de pared de cada foto: llega antes que el local, como una ola. */
const COLOR: Record<Rubro, string> = { ferreteria: '#F0B71C', kiosco: '#E2573A', lubricentro: '#62A4C6', resto: '#72A757', otro: '#E88A3C' };

/** Largo del scroll, en pantallas: el paso de un momento al siguiente, lo que se recorre adentro de cada uno y la pausa para leer. */
const PASOS = [1.15, 1.25, 1.7, 0.8, 1.15, 0.8];
const DEDO = ScrollTrigger.isTouch === 1;
const RECORRIDO = [0, 0, 0, 0, 2, 0, 0];
const PAUSA = 0.08;
const LARGO = [...PASOS, ...RECORRIDO].reduce((a, b) => a + b) + PAUSA * MOMENTOS;

/** Un día del negocio: el scroll abre la persiana, entra a la caja y cierra de noche. Después pasan los clientes y el local desarmado. */
const Historia: React.FC = () => {
  const { language } = useLanguage();
  const t = contenido[language];
  const raiz = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [quieta, setQuieta] = useState(quiereQuieto);
  const [sinPelicula, setSinPelicula] = useState(false);
  const [rubro, setRubro] = useState<Rubro>('ferreteria');
  const cambiar = useRef<(r: Rubro, x: number, y: number) => void>(() => undefined);
  const irA = useRef<(n: number, negocio?: number) => void>(() => undefined);

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-quieto', quieta);
  }, [quieta]);

  useGSAP(
    () => {
      if (quieta) return;
      const canvas = lienzo.current!;
      const caja = canvas.parentElement!;
      const vertical = window.innerWidth / window.innerHeight < 1.2;
      // Con el ahorro de datos activado se baja uno de cada cuatro cuadros.
      const ahorro = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
      const pelicula = new Pelicula(canvas, vertical ? 'chico' : 'grande', ahorro ? 4 : vertical ? 2 : 1, !ahorro);
      const momentos = gsap.utils.toArray<HTMLElement>('.momento', raiz.current);
      const estado = { t: 0, paseo: 0, arme: 0, luces: [1, 1, 1, 1, 1] };
      const calle = raiz.current!.querySelector<HTMLElement>('.calle')!;
      const negocios = gsap.utils.toArray<HTMLElement>('li', calle);
      const piezas = gsap.utils.toArray<HTMLElement>('.pieza', raiz.current);
      let elegido: Rubro = 'ferreteria';
      let ola: Ola | null = null;
      let ultimo = -1;

      // En el celular no entran los cinco textos: se ilumina una pieza por vez, sola, hasta que la persona toca una.
      let pieza = -1;
      const iluminar = (n: number) => {
        pieza = n;
        piezas.forEach((e, i) => e.classList.toggle('foco', i === n));
        gsap.to(estado.luces, { ...Object.fromEntries(piezas.map((_, i) => [i, i === n ? 1 : 0.5])), duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: pintar });
        if (!elegida) turno.restart(true);
      };
      let elegida = false;
      const turno = gsap.delayedCall(2.6, () => iluminar((pieza + 1) % piezas.length)).pause();
      const tocar = (e: MouseEvent) => {
        if (!vertical || Math.round(estado.t) !== 5) return;
        const y = e.clientY - canvas.getBoundingClientRect().top;
        const cual = piezasEn(caja.clientWidth, caja.clientHeight, 1).findIndex((p) => y >= p.y && y <= p.y + p.alto);
        if (cual < 0) return;
        elegida = true;
        turno.pause();
        iluminar(cual);
      };
      canvas.addEventListener('click', tocar);

      const pintar = () => {
        const { t: ahora } = estado;
        const w = caja.clientWidth;
        const h = caja.clientHeight;
        if (ahora < MOMENTOS - 1) ola = null;
        const escenas = [PELICULA, PELICULA, PELICULA, PELICULA, 'calle', 'piezas', FOTO[elegido]];
        const colores = ['#E88A3C', '#E9AC12', '#12444A', '#172B36', FONDO.calle, FONDO.piezas, COLOR[elegido]];
        const cambio = cambioEn(ahora);
        const llegada: Ola | null = cambio && { de: escenas[cambio[0]], a: escenas[cambio[1]], color: colores[cambio[1]], x: w * (vertical || cambio[0] > 3 ? 0.5 : 0.64), y: h * 0.72, k: cambio[2] };
        // Al llegar y al irse, el local está entero: todas las piezas con la misma luz.
        const quieto = Math.max(0, 1 - Math.abs(ahora - 5) * 6);
        pelicula.mostrar(ahora, ola ?? llegada, { ...estado, luces: estado.luces.map((l) => 1 - (1 - l) * quieto) });
        if (ahora > 3 && ahora < 5) {
          // Los nombres van pegados a lo que se dibuja en el canvas; el del negocio en foco se agranda.
          const l = lugarCalle(w, h, estado.paseo);
          Object.assign(calle.style, { width: `${l.ancho}px`, transform: `translate3d(${l.x}px, ${l.y + l.alto}px, 0)` });
          calle.style.setProperty('--alto', `${l.alto}px`);
          const foco = PASEO_CALLE.findIndex((p, i) => estado.paseo > 0.08 && estado.paseo < (p + (PASEO_CALLE[i + 1] ?? 2)) / 2);
          calle.classList.toggle('de-cerca', foco >= 0);
          negocios.forEach((e, i) => e.classList.toggle('foco', i === foco));
        }
        // Cada escena se baja un rato antes de que haga falta.
        if (ahora > 1) ['calle', 'piezas'].forEach((e) => void pelicula.fija(e));
        if (ahora > 3) RUBROS.forEach((r) => void pelicula.fija(FOTO[r]));
        const m = Math.round(ahora);
        if (m !== ultimo) {
          ultimo = m;
          momentos.forEach((e, i) => e.classList.toggle('activo', i === m));
          // Lo que asome al estirar la página tiene el color de la escena.
          document.documentElement.style.backgroundColor = colores[m];
          if (vertical && m === 5) iluminar(Math.max(pieza, 0));
          else turno.pause();
        }
        document.documentElement.dataset.luz = ahora > 1.5 && ahora < 3.6 ? 'noche' : 'dia';
      };

      cambiar.current = (r, x, y) => {
        if (r === elegido) return;
        const c = caja.getBoundingClientRect();
        const nueva: Ola = { de: FOTO[elegido], a: FOTO[r], color: COLOR[r], x: x - c.left, y: y - c.top, k: 0 };
        elegido = r;
        void pelicula.fija(nueva.a).then(() => {
          if (elegido !== r) return;
          ola = nueva;
          gsap.to(nueva, { k: 1, duration: 1.25, ease: 'power2.inOut', onUpdate: pintar, onComplete: () => { if (ola === nueva) ola = null; pintar(); } });
        });
      };

      const medir = () => {
        // El canvas ocupa la ventana sin la barra del navegador; el local se apoya donde termina con la barra puesta.
        pelicula.tamano(canvas.clientWidth, canvas.clientHeight, caja.clientHeight);
        const [w, h] = [caja.clientWidth, caja.clientHeight];
        piezasEn(w, h, 1).forEach((p, i) => {
          piezas[i].style.top = `${p.y + p.alto / 2}px`;
          piezas[i].style.setProperty('--linea', `${Math.max(0, w * 0.72 - p.x - p.ancho - 20)}px`);
        });
        pintar();
      };
      medir();
      const o = new ResizeObserver(medir);
      o.observe(caja);

      pelicula
        .cargar()
        .then(() => { caja.dataset.listo = 'si'; })
        .catch((e) => {
          console.warn('No se pudo mostrar la película', e);
          setSinPelicula(true);
          setQuieta(true);
        });

      // Los textos: cada uno se va para arriba cuando arranca el paso y el siguiente sube al llegar.
      gsap.set(momentos.slice(1).flatMap((e) => gsap.utils.toArray<HTMLElement>('.sube', e)), { yPercent: 145 });
      gsap.set(momentos.slice(1).map((e) => e.querySelector('.aparece')), { opacity: 0, y: 24 });
      gsap.set([calle.parentElement, ...piezas], { opacity: 0 });
      const tramos: [number, number][] = [[0, 0]];
      const frenos: [number, number][] = [[0, 0]];
      const linea = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate: pintar });
      let cursor = PAUSA / 2;
      PASOS.forEach((d, i) => {
        const [va, viene] = [momentos[i], momentos[i + 1]];
        linea
          .to(estado, { t: i + 1, duration: d }, cursor)
          .to(va.querySelectorAll('.sube'), { yPercent: -145, duration: d * 0.24, stagger: d * 0.03, ease: 'power1.in' }, cursor)
          .to(va.querySelector('.aparece'), { opacity: 0, y: -24, duration: d * 0.2 }, cursor)
          .to(viene.querySelectorAll('.sube'), { yPercent: 0, duration: d * 0.3, stagger: d * 0.05, ease: 'power2.out' }, cursor + d * 0.62)
          .to(viene.querySelector('.aparece'), { opacity: 1, y: 0, duration: d * 0.26, ease: 'power1.out' }, cursor + d * 0.74);
        // El local llega armado y se separa; el nombre de cada pieza aparece cuando queda en su lugar.
        if (i === 4) {
          linea
            .to(estado, { arme: 1, duration: d * 0.55, ease: 'power2.inOut' }, cursor + d * 0.45)
            .to(piezas, { opacity: 1, duration: d * 0.14, stagger: d * 0.05 }, cursor + d * 0.66)
            .to(calle.parentElement, { opacity: 0, duration: d * 0.16 }, cursor);
        }
        if (i === 3) linea.to(calle.parentElement, { opacity: 1, duration: d * 0.26 }, cursor + d * 0.74);
        if (i === 5) linea.to(piezas, { opacity: 0, duration: d * 0.16 }, cursor);
        cursor += d;
        const llega = cursor + PAUSA / 2;
        tramos.push([llega, llega + RECORRIDO[i + 1]]);
        frenos.push([llega, llega]);
        if (i === 3) {
          // En la calle frena en cada negocio. El título se va cuando la cámara se acerca.
          linea.to(estado, { paseo: 1, duration: RECORRIDO[4] }, llega).to(viene.querySelectorAll('.sube'), { yPercent: -145, duration: 0.2, ease: 'power1.in' }, llega).to(viene.querySelector('.aparece'), { opacity: 0, duration: 0.14 }, llega);
          PASEO_CALLE.forEach((p) => frenos.push([llega + p * RECORRIDO[4], llega + p * RECORRIDO[4]]));
        }
        cursor += PAUSA + RECORRIDO[i + 1];
      });
      linea.to({}, { duration: 0.001 }, LARGO - 0.001);
      frenos[frenos.length - 1][1] = LARGO; // En el final de la página no retrocede.
      const [puntos, paradas] = [tramos, frenos].map((l) => l.map(([a, b]): [number, number] => [a / LARGO, b / LARGO]));
      let reposo = 0; // Dónde quedó la última vez que frenó.
      const st = ScrollTrigger.create({
        trigger: raiz.current,
        start: 'top top',
        end: 'bottom bottom',
        // Al soltar la barra de scroll la película termina el paso: nunca queda frenada a mitad de camino.
        snap: { snapTo: (v, st) => (reposo = frenoPara(v, st?.direction ?? 1, reposo, paradas, 0.1 / LARGO)), directional: false, inertia: false, duration: { min: 0.3, max: 0.6 }, delay: 0.3, ease: 'none' },
      });
      // El scroll salta de un freno a otro: la película los une a su ritmo.
      const suavidad = DEDO ? 0.25 : 0.45;
      let [pos, vel, prisa] = [st.progress * LARGO, 0, false];
      linea.time(pos);
      const avanzar = (_: number, ms: number) => {
        const meta = st.progress * LARGO;
        if (pos === meta) {
          prisa = false;
          return;
        }
        [pos, vel] = seguir(pos, vel, meta, Math.min(ms, 50) / 1000, suavidad, prisa);
        if (Math.abs(meta - pos) < 0.0005) [pos, vel] = [meta, 0];
        linea.time(pos);
      };
      gsap.ticker.add(avanzar);
      // Hasta que la sección no llegó y no bajó su foto, el scroll espera. Si la foto no viene, no lo deja trabado.
      let bajada = true;
      const dejarDeEscuchar = escucharPasos(raiz.current!, {
        libre: () => bajada && Math.abs(st.progress * LARGO - pos) < 0.02,
        hay: (sentido) => proximoFreno(st.progress * LARGO, sentido, frenos) !== undefined,
        dar: (sentido) => {
          const a = proximoFreno(st.progress * LARGO, sentido, frenos)!;
          const escena = [...FIJAS, 'calle', 'piezas', FOTO[elegido]][tramos.findIndex(([, b]) => a <= b)];
          bajada = false;
          void Promise.race([pelicula.fija(escena), new Promise((listo) => setTimeout(listo, 5000))]).then(() => { bajada = true; });
          prisa = false;
          window.scrollTo({ top: st.start + ((st.end - st.start) * a) / LARGO, behavior: 'instant' as ScrollBehavior });
        },
      });
      irA.current = (n, negocio) => {
        const [desde, hasta] = puntos[n];
        if (negocio === undefined && Math.round(estado.t) === n) return;
        const a = negocio === undefined ? desde : desde + (hasta - desde) * PASEO_CALLE[negocio];
        prisa = true;
        window.scrollTo({ top: st.start + (st.end - st.start) * a, behavior: 'instant' as ScrollBehavior });
      };

      return () => {
        gsap.ticker.remove(avanzar);
        dejarDeEscuchar();
        o.disconnect();
        turno.kill();
        canvas.removeEventListener('click', tocar);
        pelicula.destruir();
        document.documentElement.style.backgroundColor = '';
        delete document.documentElement.dataset.luz;
      };
    },
    { scope: raiz, dependencies: [quieta], revertOnUpdate: true },
  );

  const elegir = (r: Rubro, x: number, y: number) => {
    setRubro(r);
    cambiar.current(r, x, y);
  };
  // Con el teclado, la página va al momento de lo enfocado. El menú no es de ningún momento: no mueve nada.
  const alEnfocar = (e: React.FocusEvent) => {
    const momento = e.target.closest<HTMLElement>('.momento');
    if (!momento || !e.target.matches(':focus-visible')) return;
    const negocio = e.target.closest('.calle li');
    irA.current(Number(momento.dataset.n), negocio ? Array.from(negocio.parentElement!.children).indexOf(negocio) : undefined);
  };
  const fotos = ['cerrado', 'abierto', 'caja', 'noche'];
  const contenidoDelDia = (
    <main id="contenido" className="contents">
      {t.momentos.map((m, n) => (
        <Momento key={n} n={n} {...m} foto={quieta ? fotos[n] : undefined}>
          {n === 0 && (
            <>
              <VerDemo />
              {!quieta && !ofreceQuieto() && <p className="nota">{t.deslizar}</p>}
              {!sinPelicula && (quieta || ofreceQuieto()) && (
                <button
                  type="button"
                  className="nota activar"
                  onClick={() => {
                    guardarMovimiento(quieta);
                    setQuieta(!quieta);
                  }}
                >
                  {quieta ? t.activar : t.aquietar}
                </button>
              )}
            </>
          )}
        </Momento>
      ))}
      <Momento n={4} titulo={t.calle.titulo} bajada={t.calle.bajada} aparte={<Calle quieta={quieta} />} />
      <Momento n={5} titulo={t.equipo.titulo} bajada={t.equipo.bajada} aparte={<Equipo quieta={quieta} />} />
      <Momento n={6} titulo={t.rubro.titulo} foto={quieta ? FOTO[rubro] : undefined} aparte={<Pie />}>
        <Rubros rubro={rubro} elegir={elegir} />
      </Momento>
    </main>
  );

  if (quieta) {
    return (
      <div ref={raiz} className="quieta">
        <Header />
        {contenidoDelDia}
      </div>
    );
  }
  return (
    <div ref={raiz} className="historia" style={{ height: `${(LARGO + 1) * 100}svh` }} onFocus={alEnfocar}>
      <div className="escenario">
        <Foto nombre="cerrado" />
        <canvas ref={lienzo} aria-hidden="true" />
        <Header />
        {contenidoDelDia}
      </div>
    </div>
  );
};

export default Historia;

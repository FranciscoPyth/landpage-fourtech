/** Lo que la página responde a cada gesto: si terminó de mostrar la sección, si hay otra para ese lado, y cómo pasar. */
interface Pagina { libre: () => boolean; hay: (sentido: number) => boolean; dar: (sentido: number) => void }

/** Sin girar la rueda este rato, lo que viene es otra girada y no el envión de la anterior (ms). */
const RESPIRO = 150;
/** Cuánto tiene que correrse el dedo para que cuente como una pasada (px). */
const PASADA = 24;

const TECLAS: Record<string, number> = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };

/**
 * Un gesto, una sección: la rueda, el dedo y el teclado dan de a un paso, y mientras la película no termina de
 * mostrarlo no hacen nada. La barra de scroll queda como está. Devuelve cómo sacarlo.
 */
export function escucharPasos(el: HTMLElement, { libre, hay, dar }: Pagina): () => void {
  let ultima = -Infinity;
  const rueda = (e: WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    const nueva = e.timeStamp - ultima > RESPIRO;
    ultima = e.timeStamp;
    const sentido = Math.sign(e.deltaY);
    if (nueva && libre() && hay(sentido)) dar(sentido);
  };

  let desde: { x: number; y: number } | null = null;
  let usada = false;
  const apoya = (e: TouchEvent) => {
    desde = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    usada = false;
  };
  const mueve = (e: TouchEvent) => {
    // Con dos dedos, o con la página agrandada, el gesto es del navegador.
    if (!desde || e.touches.length > 1 || (window.visualViewport?.scale ?? 1) > 1.01) return;
    const [x, y] = [desde.x - e.touches[0].clientX, desde.y - e.touches[0].clientY];
    const sentido = Math.sign(y);
    if (!usada && !hay(sentido)) return; // En las puntas queda el gesto de recargar.
    if (e.cancelable) e.preventDefault();
    if (usada || Math.abs(y) < PASADA || Math.abs(x) > Math.abs(y)) return;
    usada = true;
    if (libre()) dar(sentido);
  };

  const tecla = (e: KeyboardEvent) => {
    const sentido = (TECLAS[e.key] ?? 0) * (e.key === ' ' && e.shiftKey ? -1 : 1);
    if (!sentido || e.altKey || e.ctrlKey || e.metaKey || (e.key === ' ' && (e.target as Element).closest?.('a, button'))) return;
    e.preventDefault();
    if (!e.repeat && libre() && hay(sentido)) dar(sentido);
  };

  const activo = { passive: false };
  el.addEventListener('wheel', rueda, activo);
  el.addEventListener('touchstart', apoya, { passive: true });
  el.addEventListener('touchmove', mueve, activo);
  window.addEventListener('keydown', tecla);
  return () => {
    el.removeEventListener('wheel', rueda);
    el.removeEventListener('touchstart', apoya);
    el.removeEventListener('touchmove', mueve);
    window.removeEventListener('keydown', tecla);
  };
}

import { PARADAS, PIEZAS, cercania, cuadroDe, lugarCalle, lugarDe, mezclaDe, ordenDeCarga, piezasEn, tomaEn, tomasCerca, ventana } from './recorrido';
import type { Lugar } from './recorrido';

/** Fotos nítidas de cada momento, en el orden del día. */
export const FIJAS = ['cerrado', 'abierto', 'caja', 'noche'];

/** Fondo de las escenas que no son una foto entera: la calle de clientes y el local desarmado. */
export const FONDO = { calle: '#EBA21C', piezas: '#D9E8E1' };

/** Las escenas de la película: una por toma. */
export const TOMAS = ['toma0', 'toma1', 'toma2'];

/** Un cambio de escena que llega como una ola de color desde un punto de la pantalla. */
export interface Ola { de: string; a: string; color: string; x: number; y: number; k: number }

/**
 * La película del local dibujada en un canvas. Baja primero los momentos y después los cuadros del medio;
 * decodifica por adelantado (fuera del hilo principal) solo los que están cerca, para no llenar la memoria.
 * Cuando el scroll frena en un momento, pasa a la foto nítida.
 */
export class Pelicula {
  private bajados: (Blob | undefined)[] = [];
  private listos = new Map<number, ImageBitmap>();
  private pidiendo = new Set<number>();
  private fijas = new Map<string, ImageBitmap>();
  private bajando = new Map<string, Promise<unknown>>();
  private corte = new AbortController();
  private ctx: CanvasRenderingContext2D;
  private t = 0;
  private sentido = 1;
  private ola: Ola | null = null;
  private avance = { paseo: 0, arme: 0 };
  private dpr = 1;
  private w = 1;
  private h = 1;
  private piso = 1;

  constructor(private canvas: HTMLCanvasElement, private tam: 'grande' | 'chico', private salto: number) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
  }

  /** Devuelve cuando ya se ve la primera foto; el resto sigue bajando solo. */
  async cargar(): Promise<void> {
    // Si el navegador no entiende AVIF falla acá, y la página queda en su versión quieta.
    await this.fija(FIJAS[0]);
    if (!this.fijas.has(FIJAS[0])) throw new Error('no se pudo abrir la primera foto');
    this.pintar();
    const cola = ordenDeCarga(this.salto).values();
    const uno = async () => {
      for (let s = cola.next(); !s.done && !this.corte.signal.aborted; s = cola.next()) {
        await this.bajar(s.value).catch(() => undefined); // Si falta un cuadro se usa el de al lado.
        this.decodificar();
      }
    };
    void Promise.all(Array.from({ length: 6 }, uno)).then(() => Promise.all([...FIJAS, 'calle', 'piezas'].map((f) => this.fija(f))));
  }

  /** Baja una foto nítida. Si ya se está bajando devuelve la misma promesa. */
  fija(nombre: string): Promise<unknown> {
    if (TOMAS.includes(nombre)) return Promise.resolve(); // Sus cuadros ya se bajan aparte.
    if (nombre === 'piezas') return Promise.all(PIEZAS.map((n) => this.fija(n)));
    let p = this.bajando.get(nombre);
    if (!p) {
      p = this.traer(nombre).catch(() => void this.bajando.delete(nombre));
      this.bajando.set(nombre, p);
    }
    return p;
  }

  private async traer(nombre: string) {
    const r = await fetch(`/local/fijas/${nombre}-${this.tam}.avif`, { signal: this.corte.signal });
    if (!r.ok) throw new Error(`${nombre}: ${r.status}`);
    const b = await createImageBitmap(await r.blob());
    if (this.corte.signal.aborted) return b.close();
    this.fijas.set(nombre, b);
    this.pintar();
  }

  private async bajar(i: number) {
    const r = await fetch(`/local/${this.tam}/${String(i).padStart(3, '0')}.avif`, { signal: this.corte.signal });
    if (!r.ok) throw new Error(`cuadro ${i}: ${r.status}`);
    this.bajados[i] = await r.blob();
  }

  /** `piso` es el alto visible con la barra del navegador puesta: ahí se apoya el local. */
  tamano(w: number, h: number, piso: number) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2, 2560 / w);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    [this.w, this.h, this.piso] = [w, h, piso];
  }

  /** `avance`: cuánto se recorrió la calle y cuánto se separaron las piezas, de 0 a 1. */
  mostrar(t: number, ola: Ola | null, avance: { paseo: number; arme: number }) {
    if (t !== this.t) this.sentido = t > this.t ? 1 : -1;
    this.t = t;
    this.ola = ola;
    this.avance = avance;
    // Las fotos del momento al que se va llegando tienen que estar antes de llegar.
    [Math.floor(t), Math.ceil(t)].forEach((i) => FIJAS[i] && void this.fija(FIJAS[i]));
    if (ola) [ola.de, ola.a].forEach((f) => void this.fija(f));
    this.decodificar();
    this.pintar();
  }

  private decodificar() {
    const tomas = tomasCerca(this.t);
    const lejos = (i: number) => tomas.every((n) => Math.abs(i - cuadroDe(n, this.t)) > 12 * this.salto);
    this.listos.forEach((b, i) => {
      if (lejos(i)) {
        b.close();
        this.listos.delete(i);
      }
    });
    for (const i of tomas.flatMap((n) => ventana(cuadroDe(n, this.t), n, this.sentido, this.salto))) {
      const blob = this.bajados[i];
      if (!blob || this.listos.has(i) || this.pidiendo.has(i)) continue;
      if (this.pidiendo.size >= 5) break;
      this.pidiendo.add(i);
      createImageBitmap(blob)
        .then((b) => {
          if (this.corte.signal.aborted) return b.close();
          this.listos.set(i, b);
          if (tomasCerca(this.t).some((n) => Math.abs(i - cuadroDe(n, this.t)) <= 2 * this.salto)) this.pintar();
        })
        .catch(() => {
          this.bajados[i] = undefined;
        })
        .finally(() => {
          this.pidiendo.delete(i);
          if (!this.corte.signal.aborted) this.decodificar();
        });
    }
  }

  pintar() {
    const { ctx, ola } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (!ola) return void (this.toma(tomaEn(this.t)) || this.foto(FIJAS[Math.min(Math.round(this.t), 3)]) || this.foto(FIJAS[0]));
    if (ola.k >= 1 && this.escena(ola.a)) return;
    this.escena(ola.de);
    if (ola.k <= 0) return;
    const lejos = Math.hypot(Math.max(ola.x, this.w - ola.x), Math.max(ola.y, this.h - ola.y)) * 1.25;
    // Primero llega el color y, un poco después, el local nuevo.
    ctx.save();
    ctx.clip(borde(ola.x, ola.y, lejos * Math.min(1, ola.k * 1.25), ola.k));
    ctx.fillStyle = ola.color;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.clip(borde(ola.x, ola.y, lejos * Math.max(0, ola.k * 1.16 - 0.16), ola.k + 0.4));
    this.escena(ola.a);
    ctx.restore();
  }

  private toma(n: number): boolean {
    const pos = cuadroDe(n, this.t);
    // Al frenar, la foto nítida entra en el último cuadro y medio.
    const m = Math.min(Math.round(this.t), PARADAS.length - 1);
    const falta = tomaEn(m) === n ? Math.abs(pos - PARADAS[m]) / (1.5 * this.salto) : 1;
    if (!falta && this.foto(FIJAS[m])) return true;
    const partes = mezclaDe(pos, n, this.salto);
    let dibujar = partes.filter(([i]) => this.listos.has(i));
    if (dibujar.length < partes.length) {
      // Todavía no están los dos: va entero el más cercano que haya de esta toma.
      let mejor = -1;
      this.listos.forEach((_, i) => {
        if (i >= cuadroDe(n, -1) && i <= cuadroDe(n, 9) && (mejor < 0 || Math.abs(i - pos) < Math.abs(mejor - pos))) mejor = i;
      });
      dibujar = mejor < 0 ? [] : [[mejor, 1]];
    }
    const cerca = cercania(n, this.t);
    // Sobre un fondo opaco alcanza con poner el segundo cuadro encima con su opacidad.
    dibujar.forEach(([i, o], k) => this.dibujar(this.listos.get(i)!, cerca, k ? o : 1));
    return (falta < 1 && this.foto(FIJAS[m], dibujar.length ? 1 - falta : 1)) || dibujar.length > 0;
  }

  private escena(nombre: string): boolean {
    if (TOMAS.includes(nombre)) return this.toma(TOMAS.indexOf(nombre));
    if (nombre !== 'calle' && nombre !== 'piezas') return this.foto(nombre);
    const { ctx, w, h, piso, avance } = this;
    const partes = nombre === 'calle' ? [{ nombre, ...lugarCalle(w, piso, avance.paseo) }] : piezasEn(w, piso, avance.arme);
    if (!partes.every((p) => this.fijas.has(p.nombre))) return false;
    ctx.fillStyle = FONDO[nombre];
    ctx.fillRect(0, 0, w, h);
    partes.forEach((p) => ctx.drawImage(this.fijas.get(p.nombre)!, p.x, p.y, p.ancho, p.alto));
    if (nombre === 'calle') this.enfocar();
    return true;
  }

  /** De cerca, los vecinos del negocio en foco se funden un poco con la pared. */
  private enfocar() {
    const { ctx, w, h } = this;
    const { x, ancho, foco } = lugarCalle(w, this.piso, this.avance.paseo);
    const fuerza = 0.38 * Math.min(1, this.avance.paseo / 0.16);
    for (const lado of [-1, 1]) {
      const borde = x + (foco + lado * 0.071) * ancho;
      const g = ctx.createLinearGradient(borde, 0, borde + lado * 0.03 * ancho, 0);
      g.addColorStop(0, `${FONDO.calle}00`);
      g.addColorStop(1, FONDO.calle);
      ctx.globalAlpha = fuerza;
      ctx.fillStyle = g;
      if (lado < 0) ctx.fillRect(0, 0, Math.max(0, borde), h);
      else ctx.fillRect(borde, 0, w - borde, h);
    }
    ctx.globalAlpha = 1;
  }

  private foto(nombre: string, opacidad = 1): boolean {
    const b = this.fijas.get(nombre);
    if (b) this.dibujar(b, nombre === 'caja' ? 1 : 0, opacidad);
    return !!b;
  }

  private dibujar(b: ImageBitmap, cerca: number, opacidad: number) {
    const { ctx, w, h } = this;
    const l: Lugar = lugarDe(w, this.piso, b.width, b.height, cerca);
    ctx.globalAlpha = opacidad;
    if (l.y > 0) ctx.drawImage(b, 0, 0, b.width, 1, l.x, 0, l.ancho, l.y + 1);
    const abajo = l.y + l.alto;
    if (abajo < h) ctx.drawImage(b, 0, b.height - 1, b.width, 1, l.x, abajo - 1, l.ancho, h - abajo + 1);
    ctx.drawImage(b, l.x, l.y, l.ancho, l.alto);
    ctx.globalAlpha = 1;
  }

  destruir() {
    this.corte.abort();
    this.listos.forEach((b) => b.close());
    this.listos.clear();
    this.fijas.forEach((b) => b.close());
    this.fijas.clear();
  }
}

/** Círculo de borde líquido: dos ondas de distinto largo que giran mientras crece. */
function borde(x: number, y: number, radio: number, fase: number): Path2D {
  const p = new Path2D();
  const n = 240;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = Math.max(0, radio * (1 + 0.1 * Math.sin(3 * a + 5 * fase) + 0.055 * Math.sin(6 * a - 7 * fase) + 0.02 * Math.sin(11 * a + 9 * fase)));
    p.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  p.closePath();
  return p;
}

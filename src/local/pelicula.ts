import { CORTES, PARADAS, PIEZAS, ajuste, cercania, lugarCalle, lugarDe, lugarVideo, mezclaDe, ordenDeCarga, piezasEn, posiciones, ventana } from './recorrido';
import type { Lugar } from './recorrido';

/** Fotos nítidas de cada momento, en el orden del día. */
export const FIJAS = ['cerrado', 'abierto', 'caja', 'noche'];

/** Fondo de las escenas que no son una foto entera: la calle de clientes y el local desarmado. */
export const FONDO = { calle: '#EBA21C', piezas: '#D9E8E1' };

/** La escena de la película, entre las fotos y las otras escenas. */
export const PELICULA = 'pelicula';

/** Rubros con video de la gente atendiendo. El del lubricentro salió deforme: queda la foto hasta rehacerlo. */
const CON_VIDEO = ['ferreteria', 'kiosco', 'resto', 'otro'];

/** Sin mover la cámara. */
const QUIETA = { k: 1, x: 0, y: 0 };

/** Cuánto se recorrió la calle, cuánto se separaron las piezas y cuánta luz tiene cada una, de 0 a 1. */
export interface Avance { paseo: number; arme: number; luces?: number[] }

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
  private videos = new Map<string, HTMLVideoElement>();
  private recorte = document.createElement('canvas');
  private corte = new AbortController();
  private ctx: CanvasRenderingContext2D;
  private t = 0;
  private sentido = 1;
  private ola: Ola | null = null;
  private avance: Avance = { paseo: 0, arme: 0 };
  private dpr = 1;
  private w = 1;
  private h = 1;
  private piso = 1;

  constructor(private canvas: HTMLCanvasElement, private tam: 'grande' | 'chico', private salto: number, private conVideo = true) {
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
    if (nombre === PELICULA) return Promise.resolve(); // Sus cuadros ya se bajan aparte.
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

  mostrar(t: number, ola: Ola | null, avance: Avance) {
    if (t !== this.t) this.sentido = t > this.t ? 1 : -1;
    this.t = t;
    this.ola = ola;
    this.avance = avance;
    // Las fotos del momento al que se va llegando tienen que estar antes de llegar.
    [Math.floor(t), Math.ceil(t)].forEach((i) => FIJAS[i] && void this.fija(FIJAS[i]));
    if (ola) [ola.de, ola.a].forEach((f) => void this.fija(f));
    this.atender(!ola ? [] : ola.k < 1 ? [ola.de, ola.a] : [ola.a]);
    this.decodificar();
    this.pintar();
  }

  /** Pone en marcha los videos de los rubros que se están viendo y frena los demás. Sin video queda la foto. */
  private atender(escenas: string[]) {
    // Sin el aviso de cada cuadro habría que repintar todo el tiempo.
    if (!this.conVideo || !('requestVideoFrameCallback' in HTMLVideoElement.prototype)) return;
    this.videos.forEach((v, nombre) => escenas.includes(nombre) || v.pause());
    for (const nombre of escenas.filter((e) => CON_VIDEO.includes(e))) {
      let v = this.videos.get(nombre);
      if (!v) {
        v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: `/local/rubros/${nombre}.mp4` });
        this.videos.set(nombre, v);
        const cuadro = () => {
          if (this.corte.signal.aborted) return;
          this.pintar();
          v!.requestVideoFrameCallback(cuadro);
        };
        v.requestVideoFrameCallback(cuadro);
      }
      if (v.paused) v.play().catch(() => undefined); // Con la batería baja el iPhone no lo deja arrancar.
    }
  }

  private decodificar() {
    const cerca = () => posiciones(this.t, 0.14);
    const centros = cerca();
    this.listos.forEach((b, i) => {
      if (centros.every((c) => Math.abs(i - c) > 12 * this.salto)) {
        b.close();
        this.listos.delete(i);
      }
    });
    for (const i of centros.flatMap((c) => ventana(c, this.sentido, this.salto))) {
      const blob = this.bajados[i];
      if (!blob || this.listos.has(i) || this.pidiendo.has(i)) continue;
      if (this.pidiendo.size >= 5) break;
      this.pidiendo.add(i);
      createImageBitmap(blob)
        .then((b) => {
          if (this.corte.signal.aborted) return b.close();
          this.listos.set(i, b);
          if (cerca().some((c) => Math.abs(i - c) <= 2 * this.salto)) this.pintar();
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
    const [afuera, adentro = afuera] = posiciones(this.t);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (!ola) return void (this.cuadro(afuera) || this.foto(FIJAS[Math.min(Math.round(this.t), 3)]) || this.foto(FIJAS[0]));
    if (ola.k >= 1 && this.escena(ola.a, adentro)) return;
    this.escena(ola.de, afuera);
    if (ola.k <= 0) return;
    const lejos = Math.hypot(Math.max(ola.x, this.w - ola.x), Math.max(ola.y, this.h - ola.y)) * 1.25;
    // Primero llega el color y, un poco después, el local nuevo.
    ctx.save();
    ctx.clip(borde(ola.x, ola.y, lejos * Math.min(1, ola.k * 1.25), ola.k));
    ctx.fillStyle = ola.color;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.clip(borde(ola.x, ola.y, lejos * Math.max(0, ola.k * 1.16 - 0.16), ola.k + 0.4));
    this.escena(ola.a, adentro);
    ctx.restore();
  }

  private cuadro(pos: number): boolean {
    // Al frenar, la foto nítida entra en el último cuadro y medio.
    const m = Math.min(Math.round(this.t), PARADAS.length - 1);
    const falta = Math.abs(pos - PARADAS[m]) / (1.5 * this.salto);
    if (!falta && this.foto(FIJAS[m])) return true;
    const partes = mezclaDe(pos, this.salto);
    let dibujar = partes.filter(([i]) => this.listos.has(i));
    if (dibujar.length < partes.length) {
      // Todavía no están los dos: va entero el más cercano que haya de la misma toma.
      const toma = (i: number) => CORTES.filter((c) => i >= c.entra).length;
      let mejor = -1;
      this.listos.forEach((_, i) => {
        if (toma(i) === toma(pos) && (mejor < 0 || Math.abs(i - pos) < Math.abs(mejor - pos))) mejor = i;
      });
      dibujar = mejor < 0 ? [] : [[mejor, 1]];
    }
    const cerca = cercania(pos);
    // Sobre un fondo opaco alcanza con poner el segundo cuadro encima con su opacidad.
    // Cada uno se lleva antes a la cámara de `pos`; va abajo el que queda más grande, que no deja huecos en el borde.
    const capas = dibujar.map(([i, o]) => ({ i, o, a: ajuste(this.tam, i, pos) })).sort((p, q) => q.a.k - p.a.k);
    capas.forEach(({ i, o, a }, n) => this.dibujar(this.listos.get(i)!, cerca, n ? o : 1, a));
    return (falta < 1 && this.foto(FIJAS[m], capas.length ? 1 - falta : 1, ajuste(this.tam, PARADAS[m], pos))) || capas.length > 0;
  }

  private escena(nombre: string, pos: number): boolean {
    if (nombre === PELICULA) return this.cuadro(pos);
    if (nombre !== 'calle' && nombre !== 'piezas') return this.foto(nombre);
    const { ctx, w, h, piso, avance } = this;
    const partes = nombre === 'calle' ? [{ nombre, ...lugarCalle(w, piso, avance.paseo) }] : piezasEn(w, piso, avance.arme);
    if (!partes.every((p) => this.fijas.has(p.nombre))) return false;
    ctx.fillStyle = FONDO[nombre];
    ctx.fillRect(0, 0, w, h);
    partes.forEach((p, i) => {
      ctx.globalAlpha = (nombre === 'piezas' && avance.luces?.[i]) || 1;
      ctx.drawImage(this.fijas.get(p.nombre)!, p.x, p.y, p.ancho, p.alto);
    });
    ctx.globalAlpha = 1;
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

  private foto(nombre: string, opacidad = 1, camara = QUIETA): boolean {
    const b = this.fijas.get(nombre);
    if (b) this.dibujar(b, nombre === 'caja' ? 1 : 0, opacidad, camara);
    const v = this.videos.get(nombre);
    if (b && v && v.readyState >= 2) this.animar(v, lugarVideo(lugarDe(this.w, this.piso, b.width, b.height, 0)));
    return !!b;
  }

  /** El video va con los bordes esfumados: cada navegador decodifica el color un poco distinto y se notaría el recuadro. */
  private animar(v: HTMLVideoElement, l: Lugar) {
    const { width, height } = Object.assign(this.recorte, { width: v.videoWidth, height: v.videoHeight });
    const r = this.recorte.getContext('2d')!;
    r.drawImage(v, 0, 0);
    r.globalCompositeOperation = 'destination-in';
    for (const [x, y] of [[width, 0], [0, height]]) {
      const g = r.createLinearGradient(0, 0, x, y);
      [0, 1, 1, 0].forEach((o, i) => g.addColorStop([0, 0.05, 0.95, 1][i], `rgba(0,0,0,${o})`));
      r.fillStyle = g;
      r.fillRect(0, 0, width, height);
    }
    this.ctx.drawImage(this.recorte, l.x, l.y, l.ancho, l.alto);
  }

  private dibujar(b: ImageBitmap, cerca: number, opacidad: number, { k, x, y }: ReturnType<typeof ajuste>) {
    const { ctx, w, h } = this;
    const l: Lugar = lugarDe(w, this.piso, b.width, b.height, cerca);
    ctx.save();
    ctx.transform(k, 0, 0, k, l.x * (1 - k) + x * l.ancho, l.y * (1 - k) + y * l.ancho);
    ctx.globalAlpha = opacidad;
    if (l.y > 0) ctx.drawImage(b, 0, 0, b.width, 1, l.x, 0, l.ancho, l.y + 1);
    const abajo = l.y + l.alto;
    if (abajo < h) {
      // El piso sigue en espejo: estirar solo la última fila dejaba rayas.
      const franja = Math.round(b.height * 0.04);
      ctx.save();
      ctx.translate(0, abajo - 1);
      ctx.scale(1, -1);
      ctx.drawImage(b, 0, b.height - franja, b.width, franja, l.x, abajo - 1 - h, l.ancho, h - abajo + 1);
      ctx.restore();
    }
    ctx.drawImage(b, l.x, l.y, l.ancho, l.alto);
    ctx.restore();
  }

  destruir() {
    this.corte.abort();
    this.videos.forEach((v) => {
      v.pause();
      v.removeAttribute('src');
      v.load();
    });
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

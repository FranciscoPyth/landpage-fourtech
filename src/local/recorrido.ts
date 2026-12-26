/** Lógica de la película del local: qué cuadro va con cada momento del día y dónde se dibuja. */

/** Cuadro en el que frena cada momento: cerrado, abierto, caja y noche. */
export const PARADAS = [0, 72, 176, 264];
export const TOTAL_CUADROS = 265;
/** Momentos de la página: los cuatro de la película, la calle de clientes, el local desarmado y el rubro. */
export const MOMENTOS = 7;

export const RUBROS = ['ferreteria', 'kiosco', 'lubricentro', 'resto', 'otro'] as const;
export type Rubro = (typeof RUBROS)[number];

export interface Lugar { x: number; y: number; ancho: number; alto: number }

const entre = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const suave = (v: number) => {
  const x = entre(v, 0, 1);
  return x * x * (3 - 2 * x);
};

/**
 * Las tres tomas: el local de día, la caja y el local de noche. Los cuadros los arma hornear.py, uno atrás del otro.
 * `entre` son los momentos en los que se ve cada una; donde se pisan, una ola pasa de la anterior a la siguiente.
 */
const TOMAS = [
  { cuadros: [0, 123], entre: [0, 1.82], en: (t: number) => (t <= 1 ? 72 * t : 72 + 51 * entre((t - 1) / 0.82, 0, 1) ** 1.35) },
  { cuadros: [124, 200], entre: [1.36, 2.7], en: (t: number) => (t <= 2 ? 124 + 32 * suave((t - 1.3) / 0.62) + 20 * entre((t - 1.62) / 0.38, 0, 1) : 176 + 24 * suave((t - 2) / 0.7)) },
  { cuadros: [201, 264], entre: [2.16, 3], en: (t: number) => 201 + 63 * (1 - (1 - entre((t - 2.12) / 0.88, 0, 1)) ** 1.8) },
];

/** Qué toma se ve en el momento `t`, cuando se ve una sola. */
export const tomaEn = (t: number): number => (t < 1.6 ? 0 : t < 2.45 ? 1 : 2);

/** Las tomas que hacen falta en el momento `t`. La que entra se prepara un poco antes. */
export function tomasCerca(t: number): number[] {
  const p = entre(t, 0, 3);
  return TOMAS.map((_, i) => i).filter((i) => p >= TOMAS[i].entre[0] - 0.15 && p <= TOMAS[i].entre[1]);
}

/** Cuadro de una toma en el momento `t` (puede ser intermedio). Antes y después se queda en la punta. */
export function cuadroDe(toma: number, t: number): number {
  const { cuadros, en } = TOMAS[toma];
  return entre(en(t), cuadros[0], cuadros[1]);
}

/** 0 = se ve el local entero, 1 = la cámara está en el mostrador. Son los mismos números con que se armaron los cuadros. */
export function cercania(toma: number, t: number): number {
  if (toma === 1) return 1;
  const c = cuadroDe(toma, t);
  return toma ? 1 - suave((c - 241) / 23) : suave((c - 72) / 20);
}

/** Dónde se dibuja una foto en la ventana. Si no llega hasta arriba, el hueco se completa estirando el fondo. */
export function lugarDe(w: number, h: number, fw: number, fh: number, cerca: number): Lugar {
  const alto = (w * fh) / fw;
  const vertical = fh > fw;
  // En una pantalla vertical baja se recorta piso, que sobra, para dejarle lugar al texto.
  if (vertical) return { x: 0, y: Math.min(h - alto + alto * 0.055, Math.max(0, h - alto)), ancho: w, alto };
  const lejos: Lugar = { x: 0, y: alto > h ? (h - alto) * 0.64 : h - alto, ancho: w, alto };
  if (alto >= h) return lejos;
  const k = entre(cerca, 0, 1);
  return { x: 0, y: lejos.y * (1 - k), ancho: w + ((h * fw) / fh - w) * k, alto: alto + (h - alto) * k };
}

/** Qué cuadros de la toma se dibujan en una posición intermedia, y con cuánta opacidad cada uno. */
export function mezclaDe(pos: number, toma: number, salto: number): [cuadro: number, opacidad: number][] {
  const [desde, hasta] = TOMAS[toma].cuadros;
  const p = entre(pos / salto, Math.ceil(desde / salto), Math.floor(hasta / salto));
  const i = Math.floor(p);
  const f = p - i;
  return f < 0.01 ? [[i * salto, 1]] : [[i * salto, 1 - f], [(i + 1) * salto, f]];
}

/** Primero los momentos y después los cuadros del medio, cada vez más finos. */
export function ordenDeCarga(salto: number): number[] {
  const vistos = new Set<number>(PARADAS);
  for (const paso of [20, 8, 4, 2, 1]) {
    if (paso < salto) break;
    for (let i = 0; i < TOTAL_CUADROS; i += paso) vistos.add(i);
  }
  return Array.from(vistos);
}

/** Cuadros de la toma que conviene tener decodificados: el actual primero, y más hacia donde va el scroll. */
export function ventana(pos: number, toma: number, sentido: number, salto: number): number[] {
  const [desde, hasta] = TOMAS[toma].cuadros;
  const centro = Math.round(pos / salto) * salto;
  const lista = [centro];
  for (let k = 1; k <= 10; k++) {
    lista.push(centro + k * salto * sentido);
    if (k <= 4) lista.push(centro - k * salto * sentido);
  }
  return lista.filter((i) => i >= desde && i <= hasta);
}

/** Qué escena reemplaza a cuál, y cuánto avanzó el cambio. Entre abrir y vender, y entre vender y cerrar, dura solo un rato. */
export function cambioEn(t: number): [de: number, a: number, k: number] | null {
  const i = Math.min(Math.floor(t), MOMENTOS - 2);
  if (t > PARADAS.length - 1) return [i, i + 1, t - i];
  if (!i || i >= PARADAS.length - 1) return null;
  const [desde, hasta] = [TOMAS[i].entre[0], TOMAS[i - 1].entre[1]];
  return t > desde && t < hasta ? [i, i + 1, suave((t - desde) / (hasta - desde))] : null;
}

const esVertical = (w: number, h: number) => w / h < 1.2;

/** Medidas de la foto de la calle y el centro de cada negocio, de izquierda a derecha (los imprime calle.py). */
const ASPECTO_CALLE = 4750 / 1070;
export const CENTROS_CALLE = [0.1225, 0.2657, 0.412, 0.5903, 0.7335, 0.8777];

/** Parte del paseo en la que la cámara se acerca a la vereda; después camina. */
const ACERCA = 0.16;
/** En qué parte del paseo queda en foco cada negocio. */
export const PASEO_CALLE = CENTROS_CALLE.map((c) => ACERCA + ((1 - ACERCA) * (c - CENTROS_CALLE[0])) / (CENTROS_CALLE[5] - CENTROS_CALLE[0]));

/** La calle de clientes: `paseo` arranca de lejos (0), se acerca al primer negocio y camina hasta el último (1). `foco` es en qué parte del ancho quedó el negocio del momento. */
export function lugarCalle(w: number, h: number, paseo: number): Lugar & { foco: number } {
  const vertical = esVertical(w, h);
  const lejos = h * (vertical ? 0.56 : 0.6);
  const cerca = Math.min(h - 160, (w * 0.92) / 0.142 / ASPECTO_CALLE); // Un local entra entero hasta en un celular.
  const z = suave(paseo / ACERCA);
  const alto = lejos + (cerca - lejos) * z;
  const ancho = alto * ASPECTO_CALLE;
  const y = h * (vertical ? 0.28 : 0.26) * (1 - z) + (64 + (h - 160 - cerca) / 2) * z;
    // En una pantalla ancha el primero y el último no se centran: se vería el final de la calle.
  const q = Math.max(0, paseo - ACERCA) / (1 - ACERCA);
  const foco = CENTROS_CALLE[0] + (CENTROS_CALLE[5] - CENTROS_CALLE[0]) * q;
  const punta = Math.min(0.5, (CENTROS_CALLE[0] * ancho) / w);
  const x = ancho <= w ? (w - ancho) / 2 : (w * (punta + (1 - 2 * punta) * q) - foco * ancho) * z;
  return { x, y, ancho, alto, foco };
}

/** Piezas del local desarmado, de abajo para arriba. `baja` es cuánto desciende cada una para quedar armado. */
const DESPIECE = [
  { nombre: 'vereda', x: 0, y: 1130, ancho: 1260, alto: 280, baja: 0 },
  { nombre: 'interior', x: 220, y: 810, ancho: 940, alto: 380, baja: 90 },
  { nombre: 'paredes', x: 170, y: 460, ancho: 990, alto: 385, baja: 436 },
  { nombre: 'cartel', x: 110, y: 238, ancho: 900, alto: 220, baja: 494 },
  { nombre: 'techo', x: 180, y: 0, ancho: 980, alto: 242, baja: 556 },
];
const [ANCHO_DESPIECE, ALTO_DESPIECE] = [1260, 1410];
export const PIEZAS = DESPIECE.map((p) => p.nombre);

/** Dónde va cada pieza con el local armado (0), separado (1) o en el medio. */
export function piezasEn(w: number, h: number, arme: number): (Lugar & { nombre: string })[] {
  const vertical = esVertical(w, h);
  const arriba = vertical ? h * 0.3 + 34 : 84; // En el celular, el primer nombre es más alto que su pieza.
  const libre = h - 24 - arriba;
  const s = Math.min(libre / ALTO_DESPIECE, (w * (vertical ? 0.55 : 0.4)) / ANCHO_DESPIECE);
  const aire = (libre - ALTO_DESPIECE * s) / (DESPIECE.length - 1); // Si sobra alto, las piezas se separan más.
  const x = vertical ? w - ANCHO_DESPIECE * s - 6 : w * 0.51 - (ANCHO_DESPIECE * s) / 2;
  const techo = DESPIECE[DESPIECE.length - 1];
  const centrado = ((techo.baja * s + aire * (DESPIECE.length - 1)) / 2) * (1 - arme);
  return DESPIECE.map((p, i) => ({
    nombre: p.nombre,
    x: x + p.x * s,
    y: arriba + libre - (ALTO_DESPIECE - p.y - p.baja * (1 - arme)) * s - aire * i * arme - centrado,
    ancho: p.ancho * s,
    alto: p.alto * s,
  }));
}

/**
 * Dónde termina la película al soltar el scroll. Cada tramo es un momento: si llega a uno, se queda ahí (los que
 * se recorren, como la calle, frenan donde la persona frenó). Si salió del momento en el que estaba quieta
 * (`desde`), aunque sea por una muesca de la rueda, va al próximo según la dirección. Con el dedo, el envión puede
 * pasarse de un freno entero: ahí va al más cercano.
 */
export function frenoPara(valor: number, sentido: number, desde: number, tramos: [number, number][], pausa: number, dedo = false): number {
  const cerca = tramos.find(([a, b]) => valor >= a - pausa && valor <= b + pausa);
  const borde = cerca?.[sentido < 0 ? 0 : 1] ?? 0;
  const salio = (valor - borde) * sentido > 0 && Math.abs(desde - borde) < pausa;
  if (cerca && !salio) return entre(valor, cerca[0], cerca[1]);
  const bordes = tramos.flat();
  if (dedo && bordes.some((b) => (b - desde) * sentido > pausa && (valor - b) * sentido > 0)) {
    return bordes.reduce((a, b) => (Math.abs(b - valor) < Math.abs(a - valor) ? b : a));
  }
  if (sentido < 0) return [...tramos].reverse().find(([, b]) => b < valor)?.[1] ?? tramos[0][0];
  return tramos.find(([a]) => a > valor)?.[0] ?? tramos[tramos.length - 1][1];
}

/** Pantallas por segundo que avanza la película. */
const RITMO = 0.42;

/**
 * La película persigue al scroll a su propio ritmo: arranca y frena suave, y nunca pasa más rápido de lo que se
 * alcanza a ver, por más fuerte que se gire la rueda. Si la persona saltó lejos, apura el paso.
 */
export function seguir(pos: number, vel: number, meta: number, dt: number, suavidad: number, prisa: boolean): [pos: number, vel: number] {
  const lejos = Math.abs(meta - pos);
  const tope = prisa ? 6 : RITMO + 0.5 * Math.max(0, lejos - 1.6) + 3 * Math.max(0, lejos - 3);
  // Resorte que no rebota, con velocidad máxima. La aproximación de e^-x es estable con cualquier dt.
  const w = 2 / suavidad;
  const x = w * dt;
  const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const tramo = entre(meta - pos, -tope * suavidad, tope * suavidad);
  const tmp = (vel - w * tramo) * dt;
  const nueva = pos + tramo + (tmp - tramo) * e;
  if (meta === pos || (nueva - meta) * (meta - pos) > 0) return [meta, 0];
  return [nueva, (vel - w * tmp) * e];
}

/** Leopoldo atiende las demos por este WhatsApp (el mismo que firma los mails). */
const WHATSAPP_DEMO = '5493517569078';

export function linkDemo(idioma: 'es' | 'en', negocio?: string): string {
  const texto = idioma === 'es'
    ? `Hola, vengo de 4tech.com.ar. Quiero una demo para ${negocio ?? 'mi negocio'}.`
    : `Hi, I found you at 4tech.com.ar. I would like a demo for ${negocio ?? 'my business'}.`;
  return `https://wa.me/${WHATSAPP_DEMO}?text=${encodeURIComponent(texto)}`;
}

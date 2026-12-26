/** Lógica de la película del local: qué cuadro va con cada momento del día y dónde se dibuja. */

/** Cuadro en el que frena cada momento: cerrado, abierto, caja y noche con la persiana baja (baja en los últimos 40). */
export const PARADAS = [0, 72, 176, 320];
export const TOTAL_CUADROS = 321;
/**
 * La cámara entra a la caja y se aleja en dos tomas cada vez. De `desde` a `hasta` una mancha de pintura pasa de la que
 * termina en `sale` a la que empieza en `entra`; los cuadros del medio (la unión) no se usan.
 */
export const CORTES = [
  { desde: 108, sale: 124, entra: 132, hasta: 146 },
  { desde: 196, sale: 208, entra: 224, hasta: 236 },
];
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

/** Cuadro de la película en el momento `t` (puede ser intermedio). Es una sola toma; el ritmo ya viene en los cuadros. */
export function cuadroDe(t: number): number {
  const p = entre(t, 0, PARADAS.length - 1);
  const i = Math.min(Math.floor(p), PARADAS.length - 2);
  return PARADAS[i] + (PARADAS[i + 1] - PARADAS[i]) * (p - i);
}

/**
 * Los cuadros que se ven en el momento `t`: uno solo, o el de afuera y el de adentro de la mancha. Cerca de la unión las
 * tomas frenan y arrancan suave. Con `margen` incluye también el de la toma que está por entrar o recién salió.
 */
export function posiciones(t: number, margen = 0): number[] {
  const pos = cuadroDe(t);
  const c = CORTES.find(({ desde, hasta }) => pos > desde - margen && pos < hasta + margen);
  if (!c) return [pos];
  const largo = c.hasta - c.desde;
  const u = entre((pos - c.desde) / largo, 0, 1);
  const [antes, despues] = [c.sale - c.desde, c.hasta - c.entra];
  return [
    Math.min(pos, c.sale - antes * (1 - u) ** (largo / antes)),
    Math.max(pos, c.entra + despues * u ** (largo / despues)),
  ];
}

/** 0 = se ve el local entero, 1 = la cámara está en el mostrador. Son los mismos números con que hornear.py armó los cuadros. */
export function cercania(cuadro: number): number {
  return cuadro <= PARADAS[2] ? suave((cuadro - 72) / 20) : 1 - suave((cuadro - 256) / 24);
}

/** Dónde se dibuja una foto en la ventana. Si no llega hasta arriba, el hueco se completa estirando el fondo. */
export function lugarDe(w: number, h: number, fw: number, fh: number, cerca: number): Lugar {
  const alto = (w * fh) / fw;
  const vertical = fh > fw;
  if (vertical) {
    // El local (del 53% al 94% de la foto) va en el medio del lugar que deja el texto. La caja se apoya abajo.
    const local = Math.min(h * (h < 600 ? 0.72 : 0.69), h - 8 - alto * 0.205) - alto * 0.735;
    const caja = Math.min(h - alto + alto * 0.055, Math.max(0, h - alto));
    return { x: 0, y: local + (caja - local) * entre(cerca, 0, 1), ancho: w, alto };
  }
  const lejos: Lugar = { x: 0, y: alto > h ? (h - alto) * 0.64 : h - alto, ancho: w, alto };
  if (alto >= h) return lejos;
  const k = entre(cerca, 0, 1);
  return { x: 0, y: lejos.y * (1 - k), ancho: w + ((h * fw) / fh - w) * k, alto: alto + (h - alto) * k };
}

/** Qué cuadros se dibujan en una posición intermedia, y con cuánta opacidad cada uno. */
export function mezclaDe(pos: number, salto: number): [cuadro: number, opacidad: number][] {
  const p = pos / salto;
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
  return Array.from(vistos).filter((i) => !CORTES.some((c) => i > c.sale && i < c.entra));
}

/** Cuadros que conviene tener decodificados: el actual primero, y más hacia donde va el scroll. */
export function ventana(pos: number, sentido: number, salto: number): number[] {
  const centro = Math.round(pos / salto) * salto;
  const lista = [centro];
  for (let k = 1; k <= 10; k++) {
    lista.push(centro + k * salto * sentido);
    if (k <= 4) lista.push(centro - k * salto * sentido);
  }
  return lista.filter((i) => i >= 0 && i < TOTAL_CUADROS);
}

/** Qué escena reemplaza a cuál, y cuánto avanzó el cambio. Al entrar a la caja y al alejarse dura solo un rato. */
export function cambioEn(t: number): [de: number, a: number, k: number] | null {
  const i = Math.min(Math.floor(t), MOMENTOS - 2);
  if (t > PARADAS.length - 1) return [i, i + 1, t - i];
  const pos = cuadroDe(t);
  const n = CORTES.findIndex(({ desde, hasta }) => pos > desde && pos < hasta);
  return n < 0 ? null : [n + 1, n + 2, suave((pos - CORTES[n].desde) / (CORTES[n].hasta - CORTES[n].desde))];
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
  const arriba = vertical ? 76 + Math.min(w * 0.115, h * 0.074) : 84; // En el celular, debajo del título.
  const libre = h - (vertical ? 120 : 24) - arriba; // Y abajo, el texto de la pieza iluminada.
  const s = Math.min(libre / ALTO_DESPIECE, (w * (vertical ? 0.9 : 0.4)) / ANCHO_DESPIECE);
  const aire = (libre - ALTO_DESPIECE * s) / (DESPIECE.length - 1); // Si sobra alto, las piezas se separan más.
  const x = vertical ? (w - ANCHO_DESPIECE * s) / 2 : w * 0.51 - (ANCHO_DESPIECE * s) / 2;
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

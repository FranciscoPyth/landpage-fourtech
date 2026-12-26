import { escucharPasos } from './pasos';

let ahora = 0;
let libre = true;
let hay = true;
let pasos: number[] = [];
let el: HTMLElement;
let quitar: () => void;
/** Manda el evento y devuelve si la página lo frenó (si no, el navegador scrollea solo). */
const mandar = (tipo: string, datos: object, a: Element = el) => {
  const e = Object.assign(new Event(tipo, { bubbles: true, cancelable: true }), datos);
  Object.defineProperty(e, 'timeStamp', { value: ahora });
  a.dispatchEvent(e);
  return e.defaultPrevented;
};
const rueda = (deltaY: number, mas = {}) => mandar('wheel', { deltaY, deltaX: 0, ...mas });
const dedo = (tipo: string, y: number, x = 0, cuantos = 1) => mandar(tipo, { touches: Array(cuantos).fill({ clientX: x, clientY: y }) });
const tecla = (key: string, mas = {}, a: Element = el) => mandar('keydown', { key, ...mas }, a);

beforeEach(() => {
  [ahora, libre, hay, pasos] = [1000, true, true, []];
  el = document.body.appendChild(document.createElement('div'));
  quitar = escucharPasos(el, { libre: () => libre, hay: () => hay, dar: (s) => { pasos.push(s); libre = false; } });
});
afterEach(() => {
  quitar();
  el.remove();
});

describe('rueda', () => {
  it('una muesca da un paso, y girar fuerte no da más hasta que la sección terminó', () => {
    for (let i = 0; i < 40; i++, ahora += 30) expect(rueda(120)).toBe(true);
    expect(pasos).toEqual([1]);
  });
  it('el envión que sigue cuando ya llegó no da otro paso; una girada nueva sí', () => {
    rueda(120);
    libre = true;
    for (let i = 0; i < 20; i++) { ahora += 30; rueda(120); }
    expect(pasos).toEqual([1]);
    ahora += 300;
    rueda(-120);
    expect(pasos).toEqual([1, -1]);
  });
  it('no toca el zoom con Ctrl ni el scroll de costado', () => {
    expect(rueda(120, { ctrlKey: true })).toBe(false);
    expect(rueda(2, { deltaX: 80 })).toBe(false);
    expect(pasos).toEqual([]);
  });
});

describe('dedo', () => {
  it('una pasada da un solo paso, por más larga que sea', () => {
    dedo('touchstart', 600);
    for (let y = 590; y > 100; y -= 10) dedo('touchmove', y);
    expect(pasos).toEqual([1]);
    libre = true;
    dedo('touchmove', 50);
    expect(pasos).toEqual([1]);
    dedo('touchstart', 100);
    dedo('touchmove', 200);
    expect(pasos).toEqual([1, -1]);
  });
  it('mientras la sección no terminó la pasada se ignora y la página no se mueve', () => {
    libre = false;
    dedo('touchstart', 600);
    expect(dedo('touchmove', 400)).toBe(true);
    libre = true;
    dedo('touchmove', 300);
    expect(pasos).toEqual([]);
  });
  it('deja pasar el zoom con dos dedos, y en las puntas el gesto del navegador', () => {
    dedo('touchstart', 600, 0, 2);
    expect(dedo('touchmove', 400, 0, 2)).toBe(false);
    hay = false;
    dedo('touchstart', 100);
    expect(dedo('touchmove', 300)).toBe(false);
    expect(pasos).toEqual([]);
  });
});

describe('teclado', () => {
  it('flechas, página y espacio dan un paso', () => {
    [['ArrowDown', {}], ['PageUp', {}], [' ', {}], [' ', { shiftKey: true }]].forEach(([k, mas]) => {
      libre = true;
      expect(tecla(k as string, mas as object)).toBe(true);
    });
    expect(pasos).toEqual([1, -1, 1, -1]);
  });
  it('el espacio sobre un botón lo sigue apretando, y los atajos quedan como están', () => {
    const boton = el.appendChild(document.createElement('button'));
    expect(tecla(' ', {}, boton)).toBe(false);
    expect(tecla('ArrowDown', { altKey: true })).toBe(false);
    expect(tecla('Tab')).toBe(false);
    expect(pasos).toEqual([]);
  });
});

it('al sacarlo la página vuelve a scrollear sola', () => {
  quitar();
  expect(rueda(120)).toBe(false);
  expect(pasos).toEqual([]);
});

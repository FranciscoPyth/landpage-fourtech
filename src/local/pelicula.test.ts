import { Pelicula } from './pelicula';
import type { Ola } from './pelicula';

const ola = (de: string, a: string, k: number): Ola => ({ de, a, k, color: '#fff', x: 0, y: 0 });
const avance = { paseo: 0, arme: 0 };
const ctx = new Proxy({} as Record<string, unknown>, { get: (o, p: string) => o[p] ?? (() => ({ addColorStop: () => undefined })) });

/** Los videos creados, con lo que está andando en cada momento. */
let videos: HTMLVideoElement[];
const andando = () => videos.filter((v) => !v.paused).map((v) => new URL(v.src).pathname);

beforeEach(() => {
  videos = [];
  const crear = document.createElement.bind(document);
  jest.spyOn(document, 'createElement').mockImplementation((tag: string) => {
    const e = crear(tag);
    if (tag === 'canvas') (e as HTMLCanvasElement).getContext = (() => ctx) as never;
    if (tag === 'video') {
      let quieto = true;
      Object.defineProperty(e, 'paused', { get: () => quieto });
      Object.assign(e, { play: async () => void (quieto = false), pause: () => void (quieto = true), load: () => undefined });
      videos.push(e as HTMLVideoElement);
    }
    return e;
  });
  (window as { Path2D?: unknown }).Path2D = class { lineTo() {} closePath() {} };
  (global as { fetch?: unknown }).fetch = () => new Promise(() => undefined);
  (HTMLVideoElement.prototype as { requestVideoFrameCallback?: unknown }).requestVideoFrameCallback = () => 1;
});
afterEach(() => {
  jest.restoreAllMocks();
  delete (HTMLVideoElement.prototype as { requestVideoFrameCallback?: unknown }).requestVideoFrameCallback;
});

const armar = (conVideo = true) => new Pelicula(document.createElement('canvas'), 'grande', 1, conVideo);

describe('videos de los rubros', () => {
  it('no baja ninguno hasta que se llega al rubro, y ahí anda solo el elegido, en loop y sin sonido', () => {
    const p = armar();
    p.mostrar(4, ola('calle', 'piezas', 1), avance);
    expect(videos).toHaveLength(0);
    p.mostrar(6, ola('piezas', 'kiosco', 1), avance);
    expect(andando()).toEqual(['/local/rubros/kiosco.mp4']);
    expect(videos[0]).toMatchObject({ loop: true, muted: true, playsInline: true });
  });
  it('mientras cambia de rubro andan los dos, y después para el que quedó tapado', () => {
    const p = armar();
    p.mostrar(6, ola('piezas', 'kiosco', 1), avance);
    p.mostrar(6, ola('kiosco', 'resto', 0.5), avance);
    expect(andando()).toEqual(['/local/rubros/kiosco.mp4', '/local/rubros/resto.mp4']);
    p.mostrar(6, ola('kiosco', 'resto', 1), avance);
    expect(andando()).toEqual(['/local/rubros/resto.mp4']);
  });
  it('al irse del rubro o al cerrar la película no queda ninguno andando', () => {
    const p = armar();
    p.mostrar(6, ola('piezas', 'otro', 1), avance);
    p.mostrar(5, ola('calle', 'piezas', 1), avance);
    expect(andando()).toEqual([]);
    p.mostrar(6, ola('piezas', 'otro', 1), avance);
    expect(videos).toHaveLength(1);
    p.destruir();
    expect(andando()).toEqual([]);
  });
  it('el lubricentro todavía no tiene video: queda la foto', () => {
    armar().mostrar(6, ola('piezas', 'lubricentro', 1), avance);
    expect(videos).toHaveLength(0);
  });
  it('con el ahorro de datos queda la foto', () => {
    armar(false).mostrar(6, ola('piezas', 'otro', 1), avance);
    expect(videos).toHaveLength(0);
  });
  it('si el navegador no avisa cada cuadro queda la foto', () => {
    delete (HTMLVideoElement.prototype as { requestVideoFrameCallback?: unknown }).requestVideoFrameCallback;
    armar().mostrar(6, ola('piezas', 'otro', 1), avance);
    expect(videos).toHaveLength(0);
  });
});

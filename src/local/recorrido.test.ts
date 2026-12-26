import { CENTROS_CALLE, MOMENTOS, PARADAS, PASEO_CALLE, PIEZAS, TOTAL_CUADROS, cambioEn, cercania, cuadroDe, frenoPara, linkDemo, lugarCalle, lugarDe, mezclaDe, ordenDeCarga, piezasEn, seguir, tomaEn, tomasCerca, ventana } from './recorrido';

describe('cuadroDe', () => {
  it('en cada momento del día cae justo en su foto', () => {
    expect([0, 1, 2, 3].map((t) => cuadroDe(tomaEn(t), t))).toEqual(PARADAS);
  });
  it('entre dos momentos avanza parejo', () => {
    expect(cuadroDe(0, 0.5)).toBe((PARADAS[0] + PARADAS[1]) / 2);
  });
  it('cada toma se queda en su primer y en su último cuadro: nunca muestra uno de la otra', () => {
    const [a, b, c] = [0, 1, 2].map((i) => [cuadroDe(i, -1), cuadroDe(i, 9)]);
    expect(a[0]).toBe(0);
    expect(b[0]).toBe(a[1] + 1);
    expect(c[0]).toBe(b[1] + 1);
    expect(c[1]).toBe(TOTAL_CUADROS - 1);
  });
});

describe('cercania', () => {
  it('es 0 con el local entero y 1 en el mostrador', () => {
    expect([0, 1, 2, 3, 4].map((t) => cercania(tomaEn(t), t))).toEqual([0, 0, 1, 0, 0]);
  });
});

describe('tomasCerca', () => {
  it('mientras dura la ola están las dos tomas, y la que entra se prepara un rato antes', () => {
    expect(tomasCerca(0.5)).toEqual([0]);
    expect(tomasCerca(1.3)).toEqual([0, 1]);
    expect(tomasCerca(1.6)).toEqual([0, 1]);
    expect(tomasCerca(2.4)).toEqual([1, 2]);
    expect(tomasCerca(5)).toEqual([2]);
  });
});

describe('lugarDe', () => {
  it('en una pantalla ancha cubre todo sin dejar huecos', () => {
    for (const k of [0, 0.5, 1]) {
      const l = lugarDe(1920, 945, 1440, 810, k);
      expect(l.x).toBeLessThanOrEqual(0);
      expect(l.y).toBeLessThanOrEqual(0);
      expect(l.x + l.ancho).toBeGreaterThanOrEqual(1920);
      expect(l.y + l.alto).toBeGreaterThanOrEqual(945);
    }
  });
  it('en una ventana casi cuadrada el local entra completo, apoyado abajo', () => {
    const l = lugarDe(1100, 800, 1440, 810, 0);
    expect(l.x).toBe(0);
    expect(l.ancho).toBe(1100);
    expect(l.y + l.alto).toBe(800);
    expect(l.y).toBeGreaterThan(0);
  });
  it('y en el mostrador la foto llega hasta arriba, sin perder la pared donde va el texto', () => {
    const l = lugarDe(1100, 800, 1440, 810, 1);
    expect(l.x).toBe(0);
    expect(l.y).toBe(0);
    expect(l.alto).toBeCloseTo(800);
  });
  it('en el celular no recorta el local a los costados', () => {
    const l = lugarDe(390, 844, 640, 1138, 0);
    expect([l.x, l.ancho]).toEqual([0, 390]);
    expect(l.y + l.alto).toBeCloseTo(844);
  });
});

describe('lugarDe en un celular bajo', () => {
  it('baja un poco la foto (recorta piso) para dejarle lugar al texto, sin que se vea un hueco', () => {
    const l = lugarDe(360, 560, 640, 1138, 0);
    expect(l.y).toBeGreaterThan(560 - l.alto);
    expect(l.y).toBeLessThanOrEqual(0);
    expect(l.y + l.alto * 0.94).toBeLessThanOrEqual(560); // La vereda termina al 94% de la foto y se ve entera.
  });
});

describe('mezclaDe', () => {
  it('en un cuadro justo dibuja uno solo', () => {
    expect(mezclaDe(12, 0, 1)).toEqual([[12, 1]]);
  });
  it('entre dos cuadros, la suma de opacidades es 1', () => {
    expect(mezclaDe(12.25, 0, 1)).toEqual([[12, 0.75], [13, 0.25]]);
    expect(mezclaDe(13, 0, 2)).toEqual([[12, 0.5], [14, 0.5]]);
  });
  it('nunca mezcla el final de una toma con el principio de la otra', () => {
    for (const salto of [1, 2, 4]) for (const toma of [0, 1, 2]) for (let t = 0; t <= 3; t += 0.01) {
      const [desde, hasta] = [cuadroDe(toma, -1), cuadroDe(toma, 9)];
      mezclaDe(cuadroDe(toma, t), toma, salto).forEach(([i]) => {
        expect(i % salto).toBe(0);
        expect(i).toBeGreaterThanOrEqual(desde);
        expect(i).toBeLessThanOrEqual(hasta);
      });
    }
  });
});

describe('ordenDeCarga', () => {
  it('trae todos los cuadros una sola vez y empieza por los momentos', () => {
    const orden = ordenDeCarga(1);
    expect(orden.slice(0, PARADAS.length)).toEqual(PARADAS);
    expect(orden.slice().sort((a, b) => a - b)).toEqual(Array.from({ length: TOTAL_CUADROS }, (_, i) => i));
  });
  it('salteando cuadros no pierde ningún momento', () => {
    for (const salto of [2, 4]) {
      const corto = ordenDeCarga(salto);
      expect(corto.every((i) => i % salto === 0)).toBe(true);
      expect(corto).toEqual(expect.arrayContaining(PARADAS));
      expect(new Set(corto).size).toBe((TOTAL_CUADROS - 1) / salto + 1);
    }
  });
});

describe('ventana', () => {
  it('mira más lejos hacia donde va el scroll', () => {
    const v = ventana(50, 0, 1, 1);
    expect(v[0]).toBe(50);
    expect(Math.max(...v) - 50).toBeGreaterThan(50 - Math.min(...v));
  });
  it('no se sale de la toma', () => {
    expect(ventana(0, 0, -1, 1).every((i) => i >= 0)).toBe(true);
    expect(ventana(TOTAL_CUADROS - 1, 2, 1, 2).every((i) => i < TOTAL_CUADROS)).toBe(true);
    expect(Math.max(...ventana(120, 0, 1, 1))).toBe(cuadroDe(0, 9));
  });
});

describe('cambioEn', () => {
  it('en cada momento de la película se ve una sola toma', () => {
    expect([0, 1, 2, 3].map(cambioEn)).toEqual([null, null, null, null]);
  });
  it('de la calle a la caja y de la caja a la noche cambia de toma, de a poco', () => {
    for (const [t, de] of [[1.59, 1], [2.43, 2]]) {
      const [d, a, k] = cambioEn(t)!;
      expect([d, a]).toEqual([de, de + 1]);
      expect(k).toBeCloseTo(0.5, 1);
    }
  });
  it('después de la noche, cada paso va de una escena a la siguiente', () => {
    expect(cambioEn(3.25)).toEqual([3, 4, 0.25]);
    expect(cambioEn(4.5)).toEqual([4, 5, 0.5]);
  });
  it('frenado en la calle o en las piezas, se ve esa escena y no la película', () => {
    expect(cambioEn(4)).toEqual([4, 5, 0]);
    expect(cambioEn(5)).toEqual([5, 6, 0]);
  });
  it('al final queda la última escena entera', () => {
    expect(cambioEn(MOMENTOS - 1)).toEqual([MOMENTOS - 2, MOMENTOS - 1, 1]);
  });
});

describe('lugarCalle', () => {
  const tamanos = [[1920, 855], [1366, 620], [1024, 700], [390, 760], [360, 560], [820, 1180]];
  it.each(tamanos)('en %ix%i arranca en la primera cuadra, de lejos, con lugar para el título', (w, h) => {
    const l = lugarCalle(w, h, 0);
    expect(l.x).toBeCloseTo(0);
    expect(l.y).toBeGreaterThanOrEqual(h * 0.25);
    expect(h - l.y - l.alto).toBeGreaterThanOrEqual(76); // Abajo entran el nombre y la línea de cada negocio.
  });
  it.each(tamanos)('en %ix%i la cámara se acerca y frena con cada negocio entero a la vista', (w, h) => {
    CENTROS_CALLE.forEach((c, i) => {
      const l = lugarCalle(w, h, PASEO_CALLE[i]);
      expect(l.alto).toBeGreaterThan(lugarCalle(w, h, 0).alto * 1.15);
      expect(l.x + (c - 0.071) * l.ancho).toBeGreaterThanOrEqual(0);
      expect(l.x + (c + 0.071) * l.ancho).toBeLessThanOrEqual(w);
      expect(l.y).toBeGreaterThanOrEqual(60); // No se mete abajo del menú.
      expect(h - l.y - l.alto).toBeGreaterThanOrEqual(90);
    });
  });
  it.each(tamanos)('en %ix%i avanza siempre hacia el mismo lado y no deja ver el final de la calle', (w, h) => {
    let antes = 0;
    for (let p = 0; p <= 1; p += 0.01) {
      const l = lugarCalle(w, h, p);
      expect(l.x).toBeLessThanOrEqual(antes + 1e-9);
      expect(l.x + l.ancho).toBeGreaterThanOrEqual(w - 1);
      antes = l.x;
    }
  });
  it('si entra completa queda quieta y centrada', () => {
    const l = lugarCalle(6000, 1200, 1);
    expect(l.x).toBeCloseTo(6000 - l.x - l.ancho);
  });
  it('tiene un centro por cada negocio, de izquierda a derecha', () => {
    expect(CENTROS_CALLE).toHaveLength(6);
    expect([...CENTROS_CALLE].sort((a, b) => a - b)).toEqual(CENTROS_CALLE);
    expect(PASEO_CALLE[5]).toBe(1);
  });
});

describe('piezasEn', () => {
  const tamanos = [[1920, 911], [1366, 620], [1024, 700], [390, 760], [360, 560], [820, 1180]];
  it.each(tamanos)('en %ix%i el local separado entra en la pantalla', (w, h) => {
    piezasEn(w, h, 1).forEach((p) => {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x + p.ancho).toBeLessThanOrEqual(w);
      expect(p.y).toBeGreaterThan(60);
      expect(p.y + p.alto).toBeLessThanOrEqual(h);
    });
  });
  it.each(tamanos)('en %ix%i cada pieza sube al separarse y queda arriba de la anterior', (w, h) => {
    const [armado, separado] = [piezasEn(w, h, 0), piezasEn(w, h, 1)];
    const alto = (l: typeof armado) => Math.max(...l.map((p) => p.y + p.alto)) - Math.min(...l.map((p) => p.y));
    expect(alto(separado)).toBeGreaterThan(alto(armado) * 1.3);
    separado.slice(1).forEach((p, i) => expect(p.y).toBeLessThan(separado[i].y));
  });
  it('se dibujan de la vereda al techo', () => {
    expect(piezasEn(1920, 911, 0.5).map((p) => p.nombre)).toEqual(PIEZAS);
    expect([PIEZAS[0], PIEZAS[4]]).toEqual(['vereda', 'techo']);
  });
});

describe('frenoPara', () => {
  const tramos: [number, number][] = [[0, 0], [0.3, 0.3], [0.5, 0.7], [1, 1]];
  const freno = (valor: number, sentido: number, desde: number) => frenoPara(valor, sentido, desde, tramos, 0.03);
  it('a mitad de camino termina el paso hacia donde iba el scroll', () => {
    expect(freno(0.4, 1, 0.3)).toBe(0.5);
    expect(freno(0.4, -1, 0.5)).toBe(0.3);
    expect(freno(0.8, -1, 1)).toBe(0.7);
  });
  it('una sola muesca de la rueda alcanza para pasar al siguiente', () => {
    expect(freno(0.02, 1, 0)).toBe(0.3);
    expect(freno(0.31, 1, 0.3)).toBe(0.5);
    expect(freno(0.29, -1, 0.3)).toBe(0);
    expect(freno(0.71, 1, 0.7)).toBe(1);
    expect(freno(0.49, -1, 0.5)).toBe(0.3);
  });
  it('si venía de otro momento y se pasó apenas, no saltea el que está leyendo', () => {
    expect(freno(0.31, 1, 0)).toBe(0.3);
    expect(freno(0.29, -1, 0.7)).toBe(0.3);
    expect(freno(0.71, 1, 0.55)).toBe(0.7);
  });
  it('en un momento que se recorre, se queda donde la persona frenó', () => {
    expect(freno(0.62, 1, 0.5)).toBe(0.62);
    expect(freno(0.62, -1, 0.7)).toBe(0.62);
  });
  it('con el dedo, si el envión se pasó de un freno, vuelve al más cercano en vez de saltearlo', () => {
    const dedo = (valor: number, sentido: number, desde: number) => frenoPara(valor, sentido, desde, tramos, 0.03, true);
    expect(dedo(0.36, 1, 0)).toBe(0.3);
    expect(dedo(0.45, 1, 0)).toBe(0.5);
    expect(dedo(0.24, -1, 0.7)).toBe(0.3);
    // Si no llegó a pasar ninguno, una pasada corta alcanza para ir al siguiente.
    expect(dedo(0.05, 1, 0)).toBe(0.3);
    expect(dedo(0.36, 1, 0.3)).toBe(0.5);
  });
  it('no se pasa de las puntas', () => {
    expect(freno(1, 1, 1)).toBe(1);
    expect(freno(0, -1, 0)).toBe(0);
    expect(freno(0.1, -1, 0.3)).toBe(0);
  });
});

describe('seguir', () => {
  /** Corre la película hasta llegar y devuelve los segundos y las posiciones. */
  const correr = (desde: number, meta: number, hz = 100, prisa = false) => {
    let [pos, vel, n] = [desde, 0, 0];
    const camino = [pos];
    while (Math.abs(meta - pos) > 0.01 && n < hz * 60) {
      [pos, vel] = seguir(pos, vel, meta, 1 / hz, 0.45, prisa);
      camino.push(pos);
      n++;
    }
    return { segundos: n / hz, camino };
  };
  it('un paso tarda lo suficiente para verse, aunque el scroll salte de golpe', () => {
    const { segundos } = correr(0, 1.15);
    expect(segundos).toBeGreaterThan(2.6);
    expect(segundos).toBeLessThan(4.2);
  });
  it('una girada fuerte de rueda (dos pantallas) tampoco la acelera de más', () => {
    const { camino } = correr(0, 2.4);
    expect(Math.max(...camino.slice(1).map((p, i) => (p - camino[i]) * 100))).toBeLessThan(0.9);
  });
  it.each([[0, 1.15], [3, 1.8], [0, 7]])('de %d a %d nunca retrocede ni se pasa', (desde, meta) => {
    const { camino } = correr(desde, meta);
    const s = Math.sign(meta - desde);
    camino.slice(1).forEach((p, i) => expect((p - camino[i]) * s).toBeGreaterThanOrEqual(0));
    expect((meta - camino[camino.length - 1]) * s).toBeGreaterThanOrEqual(0);
  });
  it('tarda lo mismo en un monitor de 60 y en uno de 144', () => {
    expect(correr(0, 1.15, 60).segundos).toBeCloseTo(correr(0, 1.15, 144).segundos, 0);
  });
  it('si la persona saltó lejos, lo alcanza rápido', () => {
    expect(correr(0, 7.8).segundos).toBeLessThan(7);
    expect(correr(0, 7.8, 100, true).segundos).toBeLessThan(3);
  });
  it('al volver a la pestaña no se pasa de largo', () => {
    expect(seguir(0, 0.4, 0.05, 3, 0.45, false)[0]).toBeLessThanOrEqual(0.05);
  });
});

describe('linkDemo', () => {
  const texto = (l: string) => new URL(l).searchParams.get('text');
  it('abre el WhatsApp de Fourtech con el rubro elegido', () => {
    const l = linkDemo('es', 'mi ferretería');
    expect(l.startsWith('https://wa.me/5493517569078?')).toBe(true);
    expect(texto(l)).toBe('Hola, vengo de 4tech.com.ar. Quiero una demo para mi ferretería.');
  });
  it('sin rubro pide la demo igual', () => {
    expect(texto(linkDemo('es'))).toBe('Hola, vengo de 4tech.com.ar. Quiero una demo para mi negocio.');
    expect(texto(linkDemo('en'))).toBe('Hi, I found you at 4tech.com.ar. I would like a demo for my business.');
  });
});

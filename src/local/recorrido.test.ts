import { CENTROS_CALLE, CORTES, MOMENTOS, PARADAS, PASEO_CALLE, PIEZAS, TOTAL_CUADROS, cambioEn, cercania, cuadroDe, frenoPara, linkDemo, lugarCalle, lugarDe, mezclaDe, ordenDeCarga, piezasEn, posiciones, seguir, ventana } from './recorrido';

describe('cuadroDe', () => {
  it('en cada momento del día cae justo en su foto', () => {
    expect([0, 1, 2, 3].map(cuadroDe)).toEqual(PARADAS);
    expect(cuadroDe(6)).toBe(TOTAL_CUADROS - 1);
  });
  it('la cámara va de la calle a la caja y vuelve de corrido: nunca saltea ni retrocede', () => {
    for (let t = 0.01; t <= 3; t += 0.01) {
      const paso = cuadroDe(t) - cuadroDe(t - 0.01);
      expect(paso).toBeGreaterThan(0);
      expect(paso).toBeLessThan(2.5);
    }
  });
  it('la persiana baja al final, con la cámara ya quieta, y le queda un buen rato', () => {
    expect(cuadroDe(2.7)).toBeLessThanOrEqual(PARADAS[3] - 40);
    expect(cercania(PARADAS[3] - 40)).toBe(0);
  });
});

describe('posiciones', () => {
  it('sin mancha se ve un solo cuadro', () => {
    for (const t of [0, 0.5, 1, 2, 3, 5]) expect(posiciones(t)).toEqual([cuadroDe(t)]);
  });
  it('con la mancha, afuera sigue la toma que sale y adentro ya va la que entra; la unión entre las dos no se ve nunca', () => {
    for (let t = 0; t <= 3; t += 0.005) {
      const p = posiciones(t);
      expect(p).toHaveLength(cambioEn(t) ? 2 : 1);
      p.forEach((x) => CORTES.forEach(({ sale, entra }) => expect(x > sale && x < entra).toBe(false)));
    }
  });
  it('la cámara no pega saltos: cada toma se mueve de corrido y para el mismo lado', () => {
    for (const { desde, hasta } of CORTES) {
      const t = (q: number) => 1 + (q <= 176 ? (q - 72) / 104 : 1 + (q - 176) / 144);
      let [afuera, adentro] = posiciones(t(desde + 0.01));
      expect(afuera).toBeCloseTo(desde, 0);
      for (let q = desde + 0.5; q < hasta; q += 0.5) {
        const [a, b] = posiciones(t(q));
        for (const paso of [a - afuera, b - adentro]) {
          expect(paso).toBeGreaterThanOrEqual(0);
          expect(paso).toBeLessThan(0.55);
        }
        [afuera, adentro] = [a, b];
      }
      expect(adentro).toBeCloseTo(hasta, 0);
    }
  });
  it('con margen avisa antes qué cuadros de la otra toma van a hacer falta', () => {
    const { desde, sale, entra, hasta } = CORTES[0];
    const t = (q: number) => 1 + (q - 72) / 104;
    expect(posiciones(t(desde - 5), 12).map(Math.round)).toEqual([desde - 5, entra]);
    expect(posiciones(t(hasta + 5), 12).map(Math.round)).toEqual([sale, hasta + 5]);
  });
  it('las puntas de cada toma existen aunque se bajen menos cuadros', () => {
    CORTES.forEach(({ sale, entra }) => expect([sale % 4, entra % 4]).toEqual([0, 0]));
  });
});

describe('cercania', () => {
  it('es 0 con el local entero y 1 en el mostrador', () => {
    expect(PARADAS.map(cercania)).toEqual([0, 0, 1, 0]);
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
  it('en el celular el local queda entero, con aire arriba para el texto y abajo para el pie', () => {
    for (const [w, h] of [[430, 752], [390, 664], [390, 844], [360, 640], [820, 1180]]) {
      const l = lugarDe(w, h, 800, 1422, 0);
      expect([l.x, l.ancho]).toEqual([0, w]);
      // En la foto vertical el local va del 53% (techo) al 94% (vereda) del alto.
      expect(l.y + l.alto * 0.53).toBeGreaterThan(h * 0.43);
      expect(l.y + l.alto * 0.94).toBeLessThan(h - 36);
    }
  });
  it('y en la caja la foto se apoya abajo: el mostrador no puede quedar en el aire', () => {
    const l = lugarDe(430, 752, 800, 1422, 1);
    expect(l.y + l.alto).toBeGreaterThanOrEqual(752);
  });
});

describe('lugarDe en un celular bajo', () => {
  it('baja la foto (recorta piso) para dejarle lugar al texto, pero la vereda se ve entera', () => {
    const l = lugarDe(360, 560, 800, 1422, 0);
    expect(l.y + l.alto * 0.94).toBeLessThanOrEqual(560);
    expect(l.y + l.alto * 0.53).toBeGreaterThan(560 * 0.46);
  });
});

describe('mezclaDe', () => {
  it('en un cuadro justo dibuja uno solo', () => {
    expect(mezclaDe(12, 1)).toEqual([[12, 1]]);
  });
  it('entre dos cuadros, la suma de opacidades es 1', () => {
    expect(mezclaDe(12.25, 1)).toEqual([[12, 0.75], [13, 0.25]]);
    expect(mezclaDe(13, 2)).toEqual([[12, 0.5], [14, 0.5]]);
  });
  it('salteando cuadros nunca pide uno que no existe', () => {
    for (const salto of [1, 2, 4]) for (let t = 0; t <= 3; t += 0.01) {
      mezclaDe(cuadroDe(t), salto).forEach(([i]) => {
        expect(i % salto).toBe(0);
        expect(i).toBeLessThan(TOTAL_CUADROS);
      });
    }
  });
});

describe('ordenDeCarga', () => {
  it('trae una sola vez los cuadros que se ven, sin los de la unión, y empieza por los momentos', () => {
    const orden = ordenDeCarga(1);
    expect(orden.slice(0, PARADAS.length)).toEqual(PARADAS);
    expect(orden.slice().sort((a, b) => a - b)).toEqual(Array.from({ length: TOTAL_CUADROS }, (_, i) => i).filter((i) => !CORTES.some((c) => i > c.sale && i < c.entra)));
  });
  it('salteando cuadros no pierde ningún momento', () => {
    for (const salto of [2, 4]) {
      const corto = ordenDeCarga(salto);
      expect(corto.every((i) => i % salto === 0)).toBe(true);
      expect(corto).toEqual(expect.arrayContaining(PARADAS));
      expect(corto).toEqual(expect.arrayContaining(CORTES.flatMap((c) => [c.sale, c.entra])));
      expect(new Set(corto).size).toBe(corto.length);
    }
  });
});

describe('ventana', () => {
  it('mira más lejos hacia donde va el scroll', () => {
    const v = ventana(50, 1, 1);
    expect(v[0]).toBe(50);
    expect(Math.max(...v) - 50).toBeGreaterThan(50 - Math.min(...v));
  });
  it('no se sale de la película', () => {
    expect(ventana(0, -1, 1).every((i) => i >= 0)).toBe(true);
    expect(ventana(TOTAL_CUADROS - 1, 1, 2).every((i) => i < TOTAL_CUADROS)).toBe(true);
  });
});

describe('cambioEn', () => {
  it('al entrar a la caja y al alejarse pasa una mancha de pintura que se abre de a poco', () => {
    for (const i of [1, 2]) {
      const ks: number[] = [];
      for (let t = i; t <= i + 1; t += 0.01) {
        const c = cambioEn(t);
        if (c) {
          expect(c.slice(0, 2)).toEqual([i, i + 1]);
          ks.push(c[2]);
        }
      }
      expect(ks.length).toBeGreaterThan(25);
      expect(ks).toEqual([...ks].sort((a, b) => a - b));
      expect(ks[0]).toBeLessThan(0.05);
      expect(ks[ks.length - 1]).toBeGreaterThan(0.95);
    }
  });
  it('mientras abre, frenado en cada momento y mientras baja la persiana no hay mancha', () => {
    for (const t of [0, 0.5, 1, 1.2, 2, 2.1, 2.7, 3]) expect(cambioEn(t)).toBeNull();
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
  it.each([[430, 752], [390, 664], [360, 560], [820, 1180]])('en un celular de %ix%i ocupa casi todo el ancho y deja lugar abajo para el texto de la pieza', (w, h) => {
    const p = piezasEn(w, h, 1);
    expect(Math.max(...p.map((x) => x.x + x.ancho)) - Math.min(...p.map((x) => x.x))).toBeGreaterThan(w * (h > 600 ? 0.8 : 0.7));
    expect(Math.max(...p.map((x) => x.y + x.alto))).toBeLessThanOrEqual(h - 116);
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

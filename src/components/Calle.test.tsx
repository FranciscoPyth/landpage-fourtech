import fs from 'fs';
import path from 'path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { contenido } from '../contenido/landing';
import { LanguageProvider } from '../context/LanguageContext';
import Calle from './Calle';

test('cada cliente de la calle muestra la pantalla de su propio sistema', () => {
  const caja = document.createElement('div');
  caja.innerHTML = renderToStaticMarkup(<LanguageProvider><Calle quieta={false} /></LanguageProvider>);
  const locales = Array.from(caja.querySelectorAll('.calle li'));
  expect(locales).toHaveLength(contenido.es.calle.clientes.length);
  locales.forEach((li) => {
    const foto = li.querySelector('img.pantalla');
    const nombre = li.querySelector('strong')!.textContent!;
    const archivo = path.basename(foto?.getAttribute('src') ?? 'falta', '.avif');
    expect(nombre.toLowerCase().replace(/\s/g, '')).toContain(archivo);
    expect(foto!.getAttribute('alt')).toContain(nombre);
    expect(fs.existsSync(path.join('public', foto!.getAttribute('src')!))).toBe(true);
  });
});

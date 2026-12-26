import type { Rubro } from '../local/recorrido';

/** Todos los textos de la página. Para cambiar una frase no hace falta tocar los componentes. */
export interface Contenido {
  nav: { pedir: string; idioma: string; saltar: string };
  /** Los cuatro momentos del día, en orden: cerrado, abierto, caja y noche. */
  momentos: { titulo: string[]; bajada: string }[];
  ver: string;
  cerrar: string;
  deslizar: string;
  /** Solo aparecen si el sistema tiene apagadas las animaciones. */
  activar: string;
  aquietar: string;
  /** Los negocios de la calle, en el orden de la foto. */
  calle: { titulo: string[]; bajada: string; abre: string; pantalla: string; clientes: { nombre: string; linea: string; web?: string }[] };
  /** Las habilidades, de la vereda al techo: una por pieza del local. */
  equipo: { titulo: string[]; bajada: string; habilidades: { nombre: string; linea: string }[] };
  rubro: { titulo: string[]; elegir: string; opciones: Record<Rubro, { nombre: string; linea: string; negocio: string; boton: string }> };
  pie: string;
}

/** Cloro y Consultores Industriales no tienen web pública: sus sistemas son internos y no se enlazan. */
const WEB = {
  drive: 'https://lubricentro-sistema.vercel.app/',
  mesaya: 'https://mesaya.net/',
  cuocere: 'https://cuocere.shop/',
  kioscoia: 'https://kioscoia.com/',
};

const es: Contenido = {
  nav: { pedir: 'Pedir demo', idioma: 'Switch to English', saltar: 'Ir al contenido' },
  momentos: [
    { titulo: ['Tu visión,', 'nuestra', 'creación.'], bajada: 'Sistemas de ventas, stock y caja, hechos a la medida de tu negocio.' },
    { titulo: ['Abrís.'], bajada: 'Ya sabés qué hay en stock y qué falta reponer.' },
    { titulo: ['Vendés.'], bajada: 'Pasás el lector, cobrás y sale el ticket.' },
    { titulo: ['Cerrás.'], bajada: 'Sabés cuánto tiene que haber en la caja. Apagás la luz y listo.' },
  ],
  ver: 'Ver la demo (2 min)',
  cerrar: 'Cerrar video',
  deslizar: 'Deslizá para abrir la persiana',
  activar: 'Ver con animación',
  aquietar: 'Ver sin animación',
  calle: {
    titulo: ['Ya abrieron.'],
    bajada: 'Marcas y productos que funcionan con sistemas nuestros. Las pantallas tienen datos de ejemplo.',
    abre: 'se abre en otra pestaña',
    pantalla: 'Pantalla del sistema de',
    clientes: [
      { nombre: 'Cloro Super', linea: 'Stock, caja y Mercado Pago' },
      { nombre: 'Drive Lubricentro', linea: 'Factura electrónica y contabilidad', web: WEB.drive },
      { nombre: 'MesaYa', linea: 'Pedidos y pagos desde el QR', web: WEB.mesaya },
      { nombre: 'Cuocere', linea: 'Tienda online y pedidos por WhatsApp', web: WEB.cuocere },
      { nombre: 'KioscoIA', linea: 'Ventas, stock, fiados y caja', web: WEB.kioscoia },
      { nombre: 'Consultores Industriales', linea: 'Muestras, informes y portal de clientes' },
    ],
  },
  equipo: {
    titulo: ['Lo hacemos', 'entero.'],
    bajada: 'Un mismo equipo, desde la primera charla hasta el soporte.',
    habilidades: [
      { nombre: 'Análisis', linea: 'Primero vemos cómo trabajás.' },
      { nombre: 'Integraciones', linea: 'Mercado Pago, ARCA, lector y ticketera.' },
      { nombre: 'Desarrollo', linea: 'A medida, para la compu y el celular.' },
      { nombre: 'Diseño', linea: 'Pantallas claras, con tu marca.' },
      { nombre: 'Seguridad', linea: 'Probado y protegido antes de entregarlo.' },
    ],
  },
  rubro: {
    titulo: ['¿Cuál es', 'el tuyo?'],
    elegir: 'Elegí tu rubro',
    opciones: {
      ferreteria: { nombre: 'Ferretería', linea: 'Vendés por unidad, metro, kilo o caja.', negocio: 'mi ferretería', boton: 'Pedir demo para mi ferretería' },
      kiosco: { nombre: 'Kiosco', linea: 'Ventas, fiados y caja desde el celular.', negocio: 'mi kiosco', boton: 'Pedir demo para mi kiosco' },
      lubricentro: { nombre: 'Lubricentro', linea: 'Órdenes por patente y factura electrónica.', negocio: 'mi lubricentro', boton: 'Pedir demo para mi lubricentro' },
      resto: { nombre: 'Restó', linea: 'Pedidos directo a la cocina y cuenta dividida.', negocio: 'mi restó', boton: 'Pedir demo para mi restó' },
      otro: { nombre: 'Otro', linea: 'Contanos qué hacés y lo armamos desde cero.', negocio: 'mi negocio, que es de otro rubro', boton: 'Contanos de tu negocio' },
    },
  },
  pie: 'Fourtech. Córdoba, Argentina.',
};

const en: Contenido = {
  nav: { pedir: 'Get a demo', idioma: 'Cambiar a español', saltar: 'Skip to content' },
  momentos: [
    { titulo: ['Your vision,', 'our', 'creation.'], bajada: 'Sales, stock and cash systems, made to fit your business.' },
    { titulo: ['You open.'], bajada: 'You already know what’s in stock and what to reorder.' },
    { titulo: ['You sell.'], bajada: 'Scan it, charge it, and the receipt prints.' },
    { titulo: ['You close.'], bajada: 'You know what should be in the till. Lights off, and that’s it.' },
  ],
  ver: 'Watch the demo (2 min)',
  cerrar: 'Close video',
  deslizar: 'Scroll to lift the shutter',
  activar: 'View with animation',
  aquietar: 'View without animation',
  calle: {
    titulo: ['Already open.'],
    bajada: 'Brands and products that run on our systems. The screens show sample data.',
    abre: 'opens in a new tab',
    pantalla: 'System screen for',
    clientes: [
      { nombre: 'Cloro Super', linea: 'Stock, till and Mercado Pago' },
      { nombre: 'Drive Lubricentro', linea: 'Electronic invoicing and accounting', web: WEB.drive },
      { nombre: 'MesaYa', linea: 'Orders and payments by QR', web: WEB.mesaya },
      { nombre: 'Cuocere', linea: 'Online store and WhatsApp orders', web: WEB.cuocere },
      { nombre: 'KioscoIA', linea: 'Sales, stock, store credit and till', web: WEB.kioscoia },
      { nombre: 'Consultores Industriales', linea: 'Samples, reports and client portal' },
    ],
  },
  equipo: {
    titulo: ['We build', 'all of it.'],
    bajada: 'One team, from the first chat to support.',
    habilidades: [
      { nombre: 'Analysis', linea: 'First we learn how you work.' },
      { nombre: 'Integrations', linea: 'Mercado Pago, ARCA, scanner and printer.' },
      { nombre: 'Development', linea: 'Made to measure, for desktop and phone.' },
      { nombre: 'Design', linea: 'Clear screens, with your brand.' },
      { nombre: 'Security', linea: 'Tested and protected before we hand it over.' },
    ],
  },
  rubro: {
    titulo: ['Which one', 'is yours?'],
    elegir: 'Choose your trade',
    opciones: {
      ferreteria: { nombre: 'Hardware', linea: 'Sell by unit, metre, kilo or box.', negocio: 'my hardware store', boton: 'Get a demo for my store' },
      kiosco: { nombre: 'Kiosk', linea: 'Sales, store credit and cash from your phone.', negocio: 'my corner shop', boton: 'Get a demo for my shop' },
      lubricentro: { nombre: 'Garage', linea: 'Orders by licence plate and electronic invoicing.', negocio: 'my auto service shop', boton: 'Get a demo for my workshop' },
      resto: { nombre: 'Food', linea: 'Orders straight to the kitchen and split bills.', negocio: 'my restaurant', boton: 'Get a demo for my restaurant' },
      otro: { nombre: 'Other', linea: 'Tell us what you do and we’ll build it from scratch.', negocio: 'my business, which is a different trade', boton: 'Tell us about your business' },
    },
  },
  pie: 'Fourtech. Córdoba, Argentina.',
};

export const contenido = { es, en };

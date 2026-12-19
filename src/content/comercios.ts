// Textos de la landing comercial (sistemas de gestión a medida para comercios).
// Viven acá y no en translations/index.ts para poder editarlos sin tocar los componentes.

export type Lang = 'es' | 'en';

// Leopoldo atiende las demos de la campaña por este WhatsApp (el mismo que firma los mails).
export const DEMO_WHATSAPP = '5493517569078';

export const demoLink = (lang: Lang) =>
  `https://wa.me/${DEMO_WHATSAPP}?text=${encodeURIComponent(
    lang === 'es'
      ? 'Hola, vengo de 4tech.com.ar. Quiero ver una demo del sistema con mis productos.'
      : 'Hi, I found you at 4tech.com.ar. I would like a demo of the system with my products.',
  )}`;

export const content = {
  es: {
    nav: { work: 'Proyectos', how: 'Cómo trabajamos', faq: 'Preguntas', contact: 'Contacto', cta: 'Pedir demo' },
    hero: {
      title: 'Ventas, stock y caja hechos a la medida de tu comercio.',
      subtitle:
        'Desarrollamos sistemas de gestión para ferreterías, corralones, distribuidoras y comercios con mostrador y depósito. Partimos de cómo trabajás hoy, no de un programa enlatado.',
      primary: 'Pedir una demo con mis productos',
      secondary: 'Ver el sistema en 2 minutos',
      proof: 'Ya funciona en Cloro Super, Drive Lubricentro, Consultores Industriales y Cuocere.',
      caption: 'Así se carga un remito: una foto y el stock queda al día.',
      remito: { supplier: 'Bulón del Plata S.R.L.', number: 'Remito N° 0001-00004521', qty: 'Cant.', item: 'Descripción' },
      stock: { title: 'Stock', updated: 'Actualizado recién' },
    },
    pain: {
      title: 'Lo que hoy se te va en planillas',
      intro: 'Cada comercio tiene su forma de trabajar. Estas son las tareas que más horas se llevan cuando el sistema no acompaña.',
      today: 'Hoy',
      after: 'Con un sistema a medida',
      rows: [
        ['Cada aumento del proveedor es una tarde cambiando precios a mano.', 'Aplicás el aumento por porcentaje a una marca, un rubro o toda la lista, en un minuto.'],
        ['El stock del sistema no coincide con lo que hay en el depósito.', 'Cada venta descuenta al instante, por unidad, metro, kilo o caja, en todas las sucursales.'],
        ['Alguien cruza a mano las transferencias con las ventas.', 'Los cobros de Mercado Pago se detectan y se asignan solos a su venta.'],
        ['Cargar un remito lleva media hora de tipeo.', 'Le sacás una foto y el sistema arma la carga para que solo la confirmes.'],
        ['El soporte es un bot que tarda días en contestar.', 'Hablás por WhatsApp con quienes programaron tu sistema.'],
      ],
    },
    how: {
      title: 'Miralo funcionando',
      intro: 'Dos minutos adentro de un sistema de ventas, stock y caja como los que hacemos, con el mismo circuito que usaría tu equipo todos los días.',
      stepsTitle: 'Cómo empezamos',
      steps: [
        ['Nos contás cómo trabajan hoy', 'Una llamada de 15 minutos sobre tus ventas, tu stock y tus cobros.'],
        ['Te mostramos tu sistema con tus productos', 'En 48 horas te mandamos un video del sistema funcionando con parte de tu catálogo. Sin costo.'],
        ['Lo adaptamos y pasamos tus datos', 'Cargamos tus productos, clientes y precios, y capacitamos a tu equipo.'],
        ['Arrancás con soporte directo', 'Por WhatsApp, en horario comercial, con quienes lo desarrollaron.'],
      ],
    },
    work: {
      title: 'Ya funcionando en negocios reales',
      intro: 'Rubros muy distintos, el mismo criterio: el sistema se adapta al negocio.',
      visit: 'Ver el sitio',
      map: 'Ver el comercio',
    },
    faq: {
      title: 'Preguntas frecuentes',
      intro: '¿No está tu pregunta? Escribinos y te respondemos en el día.',
      items: [
        ['¿Cuánto cuesta?', 'Depende de lo que necesite tu negocio. Hay un costo de implementación por única vez y un abono mensual que incluye servidor, copias de seguridad, actualizaciones y soporte. Después de la demo te pasamos un precio cerrado por escrito.'],
        ['¿Hace factura electrónica?', 'Sí. La facturación electrónica de ARCA ya funciona en sistemas que hicimos, como el de Drive Lubricentro.'],
        ['Ya uso otro sistema. ¿Pierdo mis datos?', 'No. Pasamos productos, clientes, precios y saldos desde tu sistema actual o desde Excel, y lo revisamos con vos antes de arrancar.'],
        ['¿Funciona en el celular?', 'Sí. Funciona en la compu, la tablet y el celular, desde el navegador. No hay que instalar nada.'],
        ['¿Y si más adelante necesito un cambio?', 'Lo hablamos y lo sumamos. El sistema crece con tu negocio.'],
        ['¿Trabajan solo en Córdoba?', 'Estamos en Córdoba y trabajamos con comercios de todo el país, por videollamada y WhatsApp.'],
      ],
      ctaTitle: 'Probalo con tus productos',
      ctaText: 'Mandanos tu catálogo o el link de tu web y en 48 horas te mostramos el sistema funcionando con tus datos.',
      cta: 'Pedir una demo con mis productos',
    },
  },
  en: {
    nav: { work: 'Projects', how: 'How we work', faq: 'FAQ', contact: 'Contact', cta: 'Book a demo' },
    hero: {
      title: 'Sales, stock and cash, built around your business.',
      subtitle:
        'We build management systems for hardware stores, building suppliers, distributors and any business with a counter and a warehouse. We start from how you work today, not from off-the-shelf software.',
      primary: 'Get a demo with my products',
      secondary: 'See the system in 2 minutes',
      proof: 'Already running at Cloro Super, Drive Lubricentro, Consultores Industriales and Cuocere.',
      caption: 'Loading a delivery note: one photo and your stock is up to date.',
      remito: { supplier: 'Bulón del Plata S.R.L.', number: 'Delivery note 0001-00004521', qty: 'Qty', item: 'Description' },
      stock: { title: 'Stock', updated: 'Updated just now' },
    },
    pain: {
      title: 'What spreadsheets are costing you today',
      intro: 'Every business works its own way. These are the tasks that eat the most hours when the system gets in the way.',
      today: 'Today',
      after: 'With a custom system',
      rows: [
        ['Every supplier price increase means an afternoon of manual edits.', 'Apply the increase by percentage to a brand, a category or the whole list in a minute.'],
        ['System stock never matches what is in the warehouse.', 'Every sale updates stock instantly, by unit, meter, kilo or box, across all branches.'],
        ['Someone matches bank transfers to sales by hand.', 'Mercado Pago payments are detected and matched to their sale automatically.'],
        ['Entering a delivery note takes half an hour of typing.', 'Take a photo and the system prepares the entry for you to confirm.'],
        ['Support is a bot that takes days to answer.', 'You talk on WhatsApp with the people who built your system.'],
      ],
    },
    how: {
      title: 'See it working',
      intro: 'Two minutes inside a sales, stock and cash system like the ones we build, following the same flow your team would use every day.',
      stepsTitle: 'How we get started',
      steps: [
        ['Tell us how you work today', 'A 15-minute call about your sales, stock and payments.'],
        ['See your system with your products', 'Within 48 hours we send you a video of the system running with part of your catalog. Free of charge.'],
        ['We adapt it and move your data', 'We load your products, customers and prices, and train your team.'],
        ['Go live with direct support', 'On WhatsApp, during business hours, with the people who built it.'],
      ],
    },
    work: {
      title: 'Already running in real businesses',
      intro: 'Very different industries, one principle: the system adapts to the business.',
      visit: 'Visit the site',
      map: 'See the store',
    },
    faq: {
      title: 'Frequently asked questions',
      intro: 'Can’t find your question? Write to us and we will answer the same day.',
      items: [
        ['How much does it cost?', 'It depends on what your business needs. There is a one-time implementation fee and a monthly plan that covers hosting, backups, updates and support. After the demo we send you a fixed written quote.'],
        ['Does it issue electronic invoices?', 'Yes. ARCA electronic invoicing already runs in systems we built, such as Drive Lubricentro’s.'],
        ['I already use another system. Will I lose my data?', 'No. We move your products, customers, prices and balances from your current system or from Excel, and review them with you before going live.'],
        ['Does it work on a phone?', 'Yes. It works on desktop, tablet and phone, right in the browser. Nothing to install.'],
        ['What if I need changes later?', 'We talk it through and add it. The system grows with your business.'],
        ['Do you only work in Córdoba?', 'We are based in Córdoba and work with businesses all over Argentina, over video calls and WhatsApp.'],
      ],
      ctaTitle: 'Try it with your products',
      ctaText: 'Send us your catalog or your website link and within 48 hours we will show you the system running with your data.',
      cta: 'Get a demo with my products',
    },
  },
} as const;

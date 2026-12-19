import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faArrowUpRightFromSquare, faCheck, faLocationDot, faPlay } from '@fortawesome/free-solid-svg-icons';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations';

type Lang = 'es' | 'en';

interface Project {
  name: string;
  industry: Record<Lang, string>;
  summary: Record<Lang, string>;
  features: Record<Lang, string[]>;
  image: string;
  imageAlt: string;
  /** 'logo' se muestra entero sobre el color de la marca; 'screenshot' llena la tarjeta. */
  imageFit: 'logo' | 'screenshot';
  /** Qué parte de la imagen se ve cuando va a sangre (por defecto, arriba). */
  imagePosition?: string;
  imageBg?: string;
  link?: { href: string; label: Record<Lang, string>; kind: 'site' | 'map' };
}

// Los sistemas de clientes que no son públicos se muestran con el logo de la marca, sin link al
// sistema (tiene login y no aporta). Los productos públicos llevan su sitio.
const projects: Project[] = [
  {
    name: 'Cloro Super',
    industry: { es: 'Limpieza y piletas · Córdoba', en: 'Cleaning & pool supplies · Córdoba' },
    summary: {
      es: 'Sistema de ventas, stock y caja hecho a medida para su local, usable desde la compu o el celular.',
      en: 'Custom sales, inventory and cash system for their store, usable from desktop or phone.',
    },
    features: {
      es: [
        'Punto de venta con lector de código de barras',
        'Conciliación automática de cobros de Mercado Pago',
        'Carga de remitos con IA: foto, PDF o voz',
      ],
      en: [
        'Point of sale with barcode scanner',
        'Automatic Mercado Pago payment reconciliation',
        'AI-powered delivery note entry: photo, PDF or voice',
      ],
    },
    image: '/proyectos/cloro-super.png',
    imageAlt: 'Logo de Cloro Super',
    // El ícono trae el agua de pileta de fondo: a sangre se ve mejor que un cuadradito chico.
    imageFit: 'screenshot',
    imagePosition: 'object-center',
    imageBg: '#3aa6e0',
    link: {
      href: 'https://www.google.com/maps/place/CLORO+Super/@-31.3536565,-64.2495555,16z/data=!4m6!3m5!1s0x94329eb190e3e813:0xc99a410ae25f79c9!8m2!3d-31.3536565!4d-64.2495555',
      label: { es: 'Ver el comercio', en: 'See the store' },
      kind: 'map',
    },
  },
  {
    name: 'Drive Lubricentro',
    industry: { es: 'Lubricentro y herramientas', en: 'Auto service & tools' },
    summary: {
      es: 'Sistema de taller completo: desde que entra el auto hasta la factura y la contabilidad.',
      en: 'End-to-end workshop system: from vehicle check-in to invoicing and accounting.',
    },
    features: {
      es: [
        'Órdenes de servicio e historial por patente',
        'Facturación electrónica ARCA',
        'Módulo contable: Libro IVA, mayores y asientos',
      ],
      en: [
        'Service orders and history by license plate',
        'Electronic invoicing (ARCA)',
        'Accounting: VAT ledger, general ledger and entries',
      ],
    },
    image: '/proyectos/lubriya.png',
    imageAlt: 'Logo de Drive Lubricentro',
    imageFit: 'logo',
    imageBg: '#ffffff',
  },
  {
    name: 'Consultores Industriales',
    industry: { es: 'Laboratorio de materiales', en: 'Materials testing lab' },
    summary: {
      es: 'Gestión integral del laboratorio, del ingreso de la muestra al informe firmado.',
      en: 'Full lab management, from sample intake to the signed report.',
    },
    features: {
      es: [
        'Ingreso de muestras y hojas de trabajo por analista',
        'Informes con verificación online',
        'Portal para que cada cliente consulte sus resultados',
      ],
      en: [
        'Sample intake and per-analyst worksheets',
        'Reports with online verification',
        'Client portal to check results',
      ],
    },
    image: '/proyectos/consultores-industriales.png',
    imageAlt: 'Logo de Consultores Industriales',
    imageFit: 'logo',
    imageBg: '#F8F6EC',
  },
  {
    name: 'Cuocere',
    industry: { es: 'Alimentos saludables · E-commerce', en: 'Healthy food · E-commerce' },
    summary: {
      es: 'Tienda online con panel de administración propio, pensada para vender sin depender de terceros.',
      en: 'Online store with its own admin panel, built to sell without depending on third parties.',
    },
    features: {
      es: [
        'Catálogo, combos y carrito con pedido por WhatsApp',
        'Conciliación de transferencias con Mercado Pago',
        'Panel para gestionar productos, pedidos y precios',
      ],
      en: [
        'Catalog, bundles and cart with WhatsApp checkout',
        'Bank transfer reconciliation via Mercado Pago',
        'Admin panel for products, orders and prices',
      ],
    },
    image: '/proyectos/cuocere-captura.jpg',
    imageAlt: 'Captura de la tienda online de Cuocere',
    imageFit: 'screenshot',
    link: { href: 'https://cuocere.shop/', label: { es: 'Ver la tienda', en: 'Visit the store' }, kind: 'site' },
  },
  {
    name: 'KioscoIA',
    industry: { es: 'Kioscos · Producto propio', en: 'Convenience stores · Our product' },
    summary: {
      es: 'Nuestro sistema para kioscos: ventas, stock, fiados y caja, todo desde el celular.',
      en: 'Our system for convenience stores: sales, stock, credit and cash, all from a phone.',
    },
    features: {
      es: [
        'Compras cargadas con una foto del remito o un audio',
        'Fiados con recordatorio por WhatsApp',
        'Caja y márgenes al día, sin planillas',
      ],
      en: [
        'Purchases entered from a photo or a voice note',
        'Store credit with WhatsApp reminders',
        'Cash and margins up to date, no spreadsheets',
      ],
    },
    image: '/proyectos/kioscoia-captura.jpg',
    imageAlt: 'Captura del sitio de KioscoIA',
    imageFit: 'screenshot',
    link: { href: 'https://kioscoia.com/', label: { es: 'Conocer KioscoIA', en: 'Discover KioscoIA' }, kind: 'site' },
  },
];

/** Video en una ventana de navegador: se carga recién cuando la persona toca "play". */
const DemoVideo: React.FC<{ label: string; play: string }> = ({ label, play }) => {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="rounded-3xl bg-white shadow-[0_30px_80px_-30px_rgba(15,23,42,0.45)] ring-1 ring-slate-200 overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="mx-auto rounded-full bg-white px-4 py-1 text-xs font-medium text-slate-500 ring-1 ring-slate-200">{label}</span>
        <span className="w-[3.25rem]" aria-hidden="true" />
      </div>
      <div className="relative aspect-video bg-neutral-950">
        {playing ? (
          <video className="absolute inset-0 h-full w-full" src="/video/demo-sistema-gestion.mp4" controls autoPlay playsInline />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 w-full" aria-label={play}>
            <img src="/video/demo-poster.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-x-0 bottom-[14%] flex justify-center">
              <span className="inline-flex items-center gap-3 rounded-[1.15rem] px-7 py-4 text-base md:text-lg font-semibold text-white bg-white/10 backdrop-blur-md border border-white/25 shadow-lg transition-all duration-300 group-hover:bg-white/20 group-hover:-translate-y-0.5 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-white">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-orange text-white">
                  <FontAwesomeIcon icon={faPlay} className="ml-0.5 text-sm" />
                </span>
                {play}
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

/** Imagen grande del proyecto: logos enteros sobre el color de la marca, capturas a sangre. */
const Showcase: React.FC<{ project: Project; className?: string }> = ({ project, className = '' }) => (
  <div
    className={`relative overflow-hidden rounded-3xl ring-1 ring-slate-200 flex items-center justify-center ${className}`}
    style={{ backgroundColor: project.imageBg ?? '#0f172a' }}
  >
    <img
      src={project.image}
      alt={project.imageAlt}
      className={
        project.imageFit === 'screenshot'
          ? `absolute inset-0 h-full w-full object-cover ${project.imagePosition ?? 'object-top'}`
          : 'max-h-[70%] max-w-[75%] object-contain'
      }
    />
  </div>
);

const Details: React.FC<{ project: Project; lang: Lang }> = ({ project, lang }) => (
  <div>
    <p className="text-lg md:text-xl text-slate-700 leading-relaxed max-w-[52ch]">{project.summary[lang]}</p>
    <ul className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-2">
      {project.features[lang].map((feature) => (
        <li key={feature} className="flex items-start gap-3 text-slate-600">
          <FontAwesomeIcon icon={faCheck} className="text-brand-orange mt-1 shrink-0" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
    {project.link && (
      <a
        href={project.link.href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 font-semibold text-slate-900 hover:text-brand-orange transition-colors"
      >
        <FontAwesomeIcon icon={project.link.kind === 'map' ? faLocationDot : faArrowUpRightFromSquare} />
        {project.link.label[lang]}
      </a>
    )}
  </div>
);

/**
 * Índice de proyectos: los nombres en grande a la izquierda y un panel que cambia al elegir uno.
 * En celular se comporta como acordeón (el panel se abre debajo del nombre elegido).
 */
const ProjectIndex: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [active, setActive] = useState(0);
  // Elegir con el mouse solo en compu: en el celular el acordeón mueve la lista y el 'hover' saltaba a otro proyecto.
  const [canHover] = useState(() => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (min-width: 1024px)').matches);
  const reduce = useReducedMotion();
  const current = projects[active];
  const fade = reduce
    ? {}
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.25 } };

  return (
    <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
      <div className="lg:col-span-5" role="tablist" aria-orientation="vertical">
        {projects.map((p, i) => {
          const isActive = i === active;
          return (
            <div key={p.name} className="border-b border-slate-200 first:border-t">
              <button
                type="button"
                role="tab"
                id={`proyecto-${i}`}
                aria-selected={isActive}
                aria-controls="panel-proyecto"
                onClick={() => setActive(i)}
                onMouseEnter={canHover ? () => setActive(i) : undefined}
                onFocus={() => setActive(i)}
                className="group w-full text-left py-6 flex items-center justify-between gap-6 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-orange"
              >
                <span>
                  <span
                    className={`block text-3xl sm:text-4xl xl:text-5xl font-bold tracking-tighter transition-colors duration-200 ${
                      isActive ? 'text-slate-900' : 'text-slate-300 group-hover:text-slate-500'
                    }`}
                  >
                    {p.name}
                  </span>
                  <span className={`mt-1 block text-sm transition-colors ${isActive ? 'text-brand-teal' : 'text-slate-400'}`}>
                    {p.industry[lang]}
                  </span>
                </span>
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className={`text-xl transition-all duration-200 ${isActive ? 'text-brand-orange translate-x-0 opacity-100' : 'opacity-0 -translate-x-2'}`}
                />
              </button>

              {/* Celular: el detalle se abre debajo del nombre elegido */}
              {isActive && (
                <div className="lg:hidden pb-8">
                  <Showcase project={p} className="aspect-[16/10]" />
                  <div className="mt-6">
                    <Details project={p} lang={lang} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="hidden lg:block lg:col-span-7 lg:sticky lg:top-28" id="panel-proyecto" role="tabpanel" aria-labelledby={`proyecto-${active}`}>
        <AnimatePresence mode="wait">
          <motion.div key={current.name} {...fade}>
            <Showcase project={current} className="aspect-[16/10] shadow-[0_30px_80px_-30px_rgba(15,23,42,0.35)]" />
            <div className="mt-8">
              <Details project={current} lang={lang} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

const ProjectsSection: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const lang: Lang = language === 'en' ? 'en' : 'es';

  return (
    <section id="projects" className="py-24 md:py-32 bg-white relative overflow-hidden">
      <div className="absolute top-40 -left-40 w-[40rem] h-[40rem] bg-brand-orange/5 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute bottom-0 -right-40 w-[36rem] h-[36rem] bg-brand-teal/5 rounded-full blur-[110px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h3 className="text-sm font-bold text-brand-orange uppercase tracking-wider mb-3">{t.projects.eyebrow}</h3>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-neutral-900 to-neutral-700/80 pb-2">
            {t.projects.title}
          </h2>
          <p className="mt-5 text-lg text-slate-600">{t.projects.description}</p>
        </div>

        <div className="max-w-5xl mx-auto">
          <DemoVideo label={t.projects.videoLabel} play={t.projects.videoPlay} />
          <ul className="mt-8 grid sm:grid-cols-2 gap-x-10 gap-y-3 max-w-4xl mx-auto">
            {t.projects.videoPoints.map((point: string) => (
              <li key={point} className="flex items-start gap-3 text-slate-700">
                <FontAwesomeIcon icon={faCheck} className="text-brand-orange mt-1 shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-28">
          <ProjectIndex lang={lang} />
        </div>

        <div className="mt-20 flex flex-col sm:flex-row items-center justify-center gap-5 text-center">
          <p className="text-2xl md:text-3xl font-bold tracking-tighter text-slate-900">{t.projects.ctaTitle}</p>
          <a
            href="#contact"
            className="group inline-flex items-center gap-3 rounded-[1.15rem] px-7 py-4 font-semibold text-slate-900 bg-white/80 backdrop-blur-md border border-slate-200 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.25)] hover:shadow-[0_16px_40px_-12px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 transition-all"
          >
            {t.projects.ctaButton}
            <FontAwesomeIcon icon={faArrowRight} className="text-brand-orange transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;

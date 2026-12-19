import React, { useState } from 'react';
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

const ProjectCard: React.FC<{ project: Project; lang: Lang }> = ({ project, lang }) => (
  <article className="group flex flex-col rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
    <div className="h-52 flex items-center justify-center overflow-hidden" style={{ backgroundColor: project.imageBg ?? '#0f172a' }}>
      <img
        src={project.image}
        alt={project.imageAlt}
        loading="lazy"
        className={
          project.imageFit === 'screenshot'
            ? `w-full h-full object-cover ${project.imagePosition ?? 'object-top'} transition-transform duration-500 group-hover:scale-105`
            : 'max-h-full max-w-full object-contain p-8 transition-transform duration-500 group-hover:scale-105'
        }
      />
    </div>
    <div className="flex flex-col flex-1 p-7">
      <span className="text-sm font-semibold text-brand-teal mb-2">{project.industry[lang]}</span>
      <h4 className="text-2xl font-bold tracking-tight text-slate-900 mb-3">{project.name}</h4>
      <p className="text-slate-600 mb-5">{project.summary[lang]}</p>
      <ul className="space-y-2 mb-6">
        {project.features[lang].map((feature) => (
          <li key={feature} className="flex items-start gap-3 text-sm text-slate-700">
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
          className="mt-auto inline-flex items-center gap-2 font-semibold text-slate-900 hover:text-brand-orange transition-colors"
        >
          <FontAwesomeIcon icon={project.link.kind === 'map' ? faLocationDot : faArrowUpRightFromSquare} />
          {project.link.label[lang]}
        </a>
      )}
    </div>
  </article>
);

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

        <div className="mt-24 grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <ProjectCard key={project.name} project={project} lang={lang} />
          ))}

          <a
            href="#contact"
            className="group relative flex flex-col justify-center rounded-3xl p-8 overflow-hidden bg-gradient-to-br from-brand-dark via-[#14394a] to-brand-teal text-white shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 min-h-[22rem]"
          >
            <h4 className="text-3xl font-bold tracking-tight mb-4">{t.projects.ctaTitle}</h4>
            <p className="text-slate-200 mb-8">{t.projects.ctaDescription}</p>
            <span className="self-start inline-flex items-center gap-3 rounded-[1.15rem] px-6 py-3 font-semibold bg-white/10 backdrop-blur-md border border-white/25 group-hover:bg-white/20 transition-colors">
              {t.projects.ctaButton}
              <FontAwesomeIcon icon={faArrowRight} className="text-brand-orange transition-transform group-hover:translate-x-1" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;

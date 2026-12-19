import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faArrowUpRightFromSquare, faCheck, faLocationDot } from '@fortawesome/free-solid-svg-icons';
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
    imageFit: 'logo',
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

const ProjectCard: React.FC<{ project: Project; lang: Lang }> = ({ project, lang }) => (
  <article className="group flex flex-col rounded-3xl overflow-hidden bg-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
    <div
      className="h-48 flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: project.imageBg ?? '#0f172a' }}
    >
      <img
        src={project.image}
        alt={project.imageAlt}
        loading="lazy"
        className={
          project.imageFit === 'screenshot'
            ? 'w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105'
            : 'max-h-full max-w-full object-contain p-6 transition-transform duration-500 group-hover:scale-105'
        }
      />
    </div>
    <div className="flex flex-col flex-1 p-7">
      <span className="text-xs font-bold uppercase tracking-wider text-brand-orange mb-2">
        {project.industry[lang]}
      </span>
      <h4 className="text-2xl font-bold text-brand-dark mb-3">{project.name}</h4>
      <p className="text-gray-600 mb-5">{project.summary[lang]}</p>
      <ul className="space-y-2 mb-6">
        {project.features[lang].map((feature) => (
          <li key={feature} className="flex items-start gap-3 text-sm text-gray-700">
            <FontAwesomeIcon icon={faCheck} className="text-brand-teal mt-1 shrink-0" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      {project.link && (
        <a
          href={project.link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-2 font-semibold text-brand-teal hover:text-brand-orange transition-colors"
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
    <section id="projects" className="py-24 bg-gray-50 relative overflow-hidden">
      <div className="absolute top-1/2 left-0 w-[40rem] h-[40rem] bg-brand-orange/5 rounded-full blur-[100px] -translate-y-1/2 -ml-20"></div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h3 className="text-sm font-bold text-brand-orange uppercase tracking-wider mb-2">{t.projects.eyebrow}</h3>
          <h2 className="text-4xl md:text-5xl font-bold text-brand-dark mb-6 leading-tight">{t.projects.title}</h2>
          <div className="w-24 h-1 bg-gradient-to-r from-brand-teal to-brand-orange mx-auto rounded-full mb-6"></div>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">{t.projects.description}</p>
        </div>

        {/* Demo en video: es lo primero que ve quien llega desde un mail. */}
        <div className="grid lg:grid-cols-5 gap-10 items-center mb-20">
          <div className="lg:col-span-3 rounded-3xl overflow-hidden shadow-2xl bg-brand-dark">
            <video
              className="w-full aspect-video"
              src="/video/demo-sistema-gestion.mp4"
              poster="/video/demo-poster.jpg"
              controls
              playsInline
              preload="none"
            />
          </div>
          <div className="lg:col-span-2">
            <h3 className="text-3xl font-bold text-brand-dark mb-4">{t.projects.videoTitle}</h3>
            <p className="text-gray-600 mb-6">{t.projects.videoDescription}</p>
            <ul className="space-y-3">
              {t.projects.videoPoints.map((point: string) => (
                <li key={point} className="flex items-start gap-3 text-gray-700">
                  <FontAwesomeIcon icon={faCheck} className="text-brand-orange mt-1 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <ProjectCard key={project.name} project={project} lang={lang} />
          ))}

          <a
            href="#contact"
            className="group flex flex-col justify-center rounded-3xl p-8 bg-gradient-to-br from-brand-dark to-brand-teal text-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 min-h-[22rem]"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange mb-3">{t.projects.ctaEyebrow}</span>
            <h4 className="text-3xl font-bold mb-4">{t.projects.ctaTitle}</h4>
            <p className="text-gray-200 mb-8">{t.projects.ctaDescription}</p>
            <span className="inline-flex items-center gap-3 font-semibold text-brand-orange">
              {t.projects.ctaButton}
              <FontAwesomeIcon icon={faArrowRight} className="transition-transform group-hover:translate-x-1" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;

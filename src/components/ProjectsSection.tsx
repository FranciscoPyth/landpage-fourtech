import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare, faCheck, faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { useLanguage } from '../context/LanguageContext';
import { content, Lang } from '../content/comercios';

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


const ProjectLink: React.FC<{ project: Project; lang: Lang }> = ({ project, lang }) =>
  project.link ? (
    <a
      href={project.link.href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 font-semibold text-brand-teal underline decoration-brand-teal/30 underline-offset-4 hover:decoration-brand-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal"
    >
      <FontAwesomeIcon icon={project.link.kind === 'map' ? faLocationDot : faArrowUpRightFromSquare} />
      {project.link.label[lang]}
    </a>
  ) : null;

const Visual: React.FC<{ project: Project; className: string }> = ({ project, className }) => (
  <div className={`flex items-center justify-center overflow-hidden ${className}`} style={{ backgroundColor: project.imageBg ?? '#0f172a' }}>
    <img
      src={project.image}
      alt={project.imageAlt}
      loading="lazy"
      className={project.imageFit === 'screenshot' ? 'w-full h-full object-cover object-top' : 'max-h-full max-w-full object-contain p-8'}
    />
  </div>
);

/** Los dos casos más parecidos a un comercio con mostrador van destacados; el resto, en lista. */
const ProjectsSection: React.FC = () => {
  const { language } = useLanguage();
  const lang: Lang = language === 'en' ? 'en' : 'es';
  const t = content[lang].work;
  const [first, second, ...rest] = projects;

  return (
    <section id="projects" className="bg-cemento py-20 md:py-28 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="max-w-3xl">
          <h2 className="text-brand-dark font-extrabold text-4xl md:text-5xl leading-[1.05] tracking-[-0.015em] [font-stretch:115%]">{t.title}</h2>
          <p className="mt-5 text-lg text-brand-dark/75">{t.intro}</p>
        </div>

        <div className="mt-14 grid lg:grid-cols-2 gap-8">
          {[first, second].map((p) => (
            <article key={p.name} className="rounded-xl overflow-hidden bg-white ring-1 ring-brand-dark/10">
              <Visual project={p} className="h-56 md:h-64" />
              <div className="p-7 md:p-9">
                <p className="text-sm font-semibold text-brand-teal">{p.industry[lang]}</p>
                <h3 className="mt-2 font-extrabold text-3xl text-brand-dark [font-stretch:112%]">{p.name}</h3>
                <p className="mt-3 text-brand-dark/75 leading-relaxed">{p.summary[lang]}</p>
                <ul className="mt-5 space-y-2">
                  {p.features[lang].map((f) => (
                    <li key={f} className="flex gap-3 text-brand-dark">
                      <FontAwesomeIcon icon={faCheck} className="mt-1 shrink-0 text-brand-teal" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6"><ProjectLink project={p} lang={lang} /></div>
              </div>
            </article>
          ))}
        </div>

        <ul className="mt-8 divide-y divide-brand-dark/15 border-y border-brand-dark/15">
          {rest.map((p) => (
            <li key={p.name} className="grid md:grid-cols-[14rem_1fr_auto] gap-6 py-7 items-center">
              <Visual project={p} className="h-28 rounded-lg ring-1 ring-brand-dark/10" />
              <div>
                <p className="text-sm font-semibold text-brand-teal">{p.industry[lang]}</p>
                <h3 className="mt-1 font-bold text-2xl text-brand-dark [font-stretch:110%]">{p.name}</h3>
                <p className="mt-2 text-brand-dark/75 leading-relaxed max-w-[60ch]">{p.summary[lang]} {p.features[lang].join('. ')}.</p>
              </div>
              <ProjectLink project={p} lang={lang} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ProjectsSection;

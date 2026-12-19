import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, MotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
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
  /** Degradé de fondo de la presentación, con los colores de la marca. */
  theme: [string, string];
  /** Captura del sistema o del sitio. Si no hay (sistemas privados), se muestra el logo o el nombre. */
  shot?: string;
  logo?: string;
  /** El logo es un ícono cuadrado (va sin placa) en lugar de un logotipo horizontal. */
  logoIsIcon?: boolean;
  link?: { href: string; label: Record<Lang, string>; kind: 'site' | 'map' };
}

// Los sistemas de clientes con login se muestran con su pantalla de entrada (sin datos) y el logo de
// la marca, sin link al sistema. Consultores es privado y MesaYa se muestra recién con NDA: van sin captura.
const projects: Project[] = [
  {
    name: 'Cloro Super',
    industry: { es: 'Limpieza y piletas · Córdoba', en: 'Cleaning & pool supplies · Córdoba' },
    summary: {
      es: 'Sistema de ventas, stock y caja hecho a medida para su local, usable desde la compu o el celular.',
      en: 'Custom sales, inventory and cash system for their store, usable from desktop or phone.',
    },
    features: {
      es: ['Punto de venta con lector de código de barras', 'Conciliación automática de cobros de Mercado Pago', 'Carga de remitos con IA: foto, PDF o voz'],
      en: ['Point of sale with barcode scanner', 'Automatic Mercado Pago payment reconciliation', 'AI-powered delivery note entry: photo, PDF or voice'],
    },
    theme: ['#075985', '#38bdf8'],
    shot: '/proyectos/cloro-sistema.jpg',
    logo: '/proyectos/cloro-super.png',
    logoIsIcon: true,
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
      es: ['Órdenes de servicio e historial por patente', 'Facturación electrónica ARCA', 'Módulo contable: Libro IVA, mayores y asientos'],
      en: ['Service orders and history by license plate', 'Electronic invoicing (ARCA)', 'Accounting: VAT ledger, general ledger and entries'],
    },
    theme: ['#1c1917', '#c2410c'],
    shot: '/proyectos/drive-sistema.jpg',
    logo: '/proyectos/lubriya.png',
  },
  {
    name: 'Consultores Industriales',
    industry: { es: 'Laboratorio de materiales', en: 'Materials testing lab' },
    summary: {
      es: 'Gestión integral del laboratorio, del ingreso de la muestra al informe firmado.',
      en: 'Full lab management, from sample intake to the signed report.',
    },
    features: {
      es: ['Ingreso de muestras y hojas de trabajo por analista', 'Informes con verificación online', 'Portal para que cada cliente consulte sus resultados'],
      en: ['Sample intake and per-analyst worksheets', 'Reports with online verification', 'Client portal to check results'],
    },
    theme: ['#0b2a5b', '#166534'],
    logo: '/proyectos/consultores-industriales.png',
  },
  {
    name: 'MesaYa',
    industry: { es: 'Restaurantes · Producto propio', en: 'Restaurants · Our product' },
    summary: {
      es: 'Nuestro sistema para restaurantes: los pedidos llegan a la cocina al instante y el mozo se libera para atender.',
      en: 'Our restaurant system: orders reach the kitchen instantly and waiters are free to focus on guests.',
    },
    features: {
      es: ['Pedidos directo a cocina, sin errores de anotación', 'Tiempo estimado real para cada pedido', 'Cuenta dividida y cobro por transferencia o Mercado Pago'],
      en: ['Orders go straight to the kitchen, no note-taking errors', 'Real estimated time for every order', 'Split bills and payment by bank transfer or Mercado Pago'],
    },
    theme: ['#3f0d1b', '#be123c'],
  },
  {
    name: 'Cuocere',
    industry: { es: 'Alimentos saludables · E-commerce', en: 'Healthy food · E-commerce' },
    summary: {
      es: 'Tienda online con panel de administración propio, pensada para vender sin depender de terceros.',
      en: 'Online store with its own admin panel, built to sell without depending on third parties.',
    },
    features: {
      es: ['Catálogo, combos y carrito con pedido por WhatsApp', 'Conciliación de transferencias con Mercado Pago', 'Panel para gestionar productos, pedidos y precios'],
      en: ['Catalog, bundles and cart with WhatsApp checkout', 'Bank transfer reconciliation via Mercado Pago', 'Admin panel for products, orders and prices'],
    },
    theme: ['#14532d', '#84cc16'],
    shot: '/proyectos/cuocere-captura.jpg',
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
      es: ['Compras cargadas con una foto del remito o un audio', 'Fiados con recordatorio por WhatsApp', 'Caja y márgenes al día, sin planillas'],
      en: ['Purchases entered from a photo or a voice note', 'Store credit with WhatsApp reminders', 'Cash and margins up to date, no spreadsheets'],
    },
    theme: ['#020617', '#047857'],
    shot: '/proyectos/kioscoia-captura.jpg',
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

/** Presentación de producto: degradé de la marca, captura en una ventana que sale del cuadro y sello con el logo. */
const Showcase: React.FC<{ project: Project; className?: string }> = ({ project, className = '' }) => {
  const [from, to] = project.theme;
  return (
    <div
      className={`relative overflow-hidden rounded-3xl ${className}`}
      style={{ backgroundImage: `linear-gradient(135deg, ${from} 0%, ${to} 100%)` }}
    >
      <div className="pointer-events-none absolute -top-1/3 -right-1/4 h-[80%] w-[70%] rounded-full bg-white/20 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '22px 22px' }}
      />

      {project.shot ? (
        <>
          <div className="absolute left-[7%] top-[5.5%] flex items-center gap-3">
            {project.logo &&
              (project.logoIsIcon ? (
                <img src={project.logo} alt="" className="h-9 w-9 rounded-xl shadow-lg ring-1 ring-white/30 object-cover" />
              ) : (
                <span className="flex h-9 items-center rounded-xl bg-white px-2.5 shadow-lg">
                  <img src={project.logo} alt="" className="h-5 w-auto" />
                </span>
              ))}
            <span className="text-sm font-semibold text-white/90 drop-shadow">{project.name}</span>
          </div>
          <div className="absolute left-[7%] top-[17%] w-[93%] overflow-hidden rounded-tl-2xl bg-white shadow-[0_30px_70px_-20px_rgba(0,0,0,0.55)] ring-1 ring-black/10">
            <div className="flex h-7 items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </div>
            <img src={project.shot} alt={`Captura de ${project.name}`} className="block w-full" />
          </div>
        </>
      ) : project.logo ? (
        <div className="absolute inset-0 flex items-center justify-center p-10">
          <div className="rounded-3xl bg-white/95 px-10 py-8 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.5)]">
            <img src={project.logo} alt={`Logo de ${project.name}`} className="max-h-28 w-auto" />
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
          <span className="text-6xl md:text-8xl font-bold tracking-tighter drop-shadow-lg">{project.name}</span>
          <span className="mt-3 text-white/70 font-medium">{project.industry.es}</span>
        </div>
      )}
    </div>
  );
};

const Details: React.FC<{ project: Project; lang: Lang }> = ({ project, lang }) => (
  <div>
    <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-[46ch]">{project.summary[lang]}</p>
    <ul className="mt-7 hidden sm:block divide-y divide-slate-200 border-y border-slate-200 max-w-[46ch]">
      {project.features[lang].map((feature) => (
        <li key={feature} className="flex items-center gap-3 py-3 text-slate-800">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-orange/10">
            <FontAwesomeIcon icon={faCheck} className="text-[11px] text-brand-orange" />
          </span>
          <span>{feature}</span>
        </li>
      ))}
    </ul>
    {project.link && (
      <a
        href={project.link.href}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-7 inline-flex items-center gap-3 rounded-[1.15rem] px-5 py-3 font-semibold text-slate-900 bg-white/80 backdrop-blur-md border border-slate-200 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.25)] hover:-translate-y-0.5 transition-all"
      >
        <FontAwesomeIcon icon={project.link.kind === 'map' ? faLocationDot : faArrowUpRightFromSquare} className="text-brand-orange" />
        {project.link.label[lang]}
      </a>
    )}
  </div>
);

/**
 * Imagen de un proyecto dentro del escenario fijo. La primera ya está; cada una de las siguientes
 * sube desde abajo cuando el scroll llega a su tramo, y la anterior se achica un poco hacia atrás.
 */
const StageImage: React.FC<{ project: Project; index: number; total: number; progress: MotionValue<number> }> = ({
  project,
  index,
  total,
  progress,
}) => {
  const start = (index - 0.6) / total;
  const end = index / total;
  const nextStart = (index + 0.65) / total; // la anterior se achica recién cuando la siguiente ya la tapa
  const nextEnd = (index + 1) / total;
  const y = useTransform(progress, [start, end], index === 0 ? ['0%', '0%'] : ['110%', '0%']);
  const scale = useTransform(progress, [nextStart, nextEnd], [1, index === total - 1 ? 1 : 0.92]);

  return (
    <motion.div style={{ y, scale, zIndex: index }} className="absolute inset-0 origin-top">
      <Showcase project={project} className="h-full w-full shadow-[0_30px_80px_-30px_rgba(15,23,42,0.45)]" />
    </motion.div>
  );
};

/**
 * Proyectos contados con el scroll: la sección queda fija y, a medida que se baja, entra cada
 * proyecto. Con "reducir movimiento" se muestran uno debajo del otro, sin efecto.
 */
const ProjectScroll: React.FC<{ lang: Lang }> = ({ lang }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const total = projects.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.min(total - 1, Math.max(0, Math.round(v * total - 0.3)));
    setActive((prev) => (prev === next ? prev : next));
  });

  const Text: React.FC<{ project: Project }> = ({ project }) => (
    <>
      <h4 className="text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tighter text-slate-900 leading-[0.95]">{project.name}</h4>
      <span className="mt-4 inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">{project.industry[lang]}</span>
      <div className="mt-6">
        <Details project={project} lang={lang} />
      </div>
    </>
  );

  if (reduce) {
    return (
      <div className="space-y-20">
        {projects.map((p) => (
          <div key={p.name} className="grid lg:grid-cols-2 gap-10 items-center">
            <Showcase project={p} className="aspect-[16/10]" />
            <div><Text project={p} /></div>
          </div>
        ))}
      </div>
    );
  }

  const current = projects[active];

  return (
    <div ref={ref} style={{ height: `${total * 90}vh` }} className="relative">
      <div className="sticky top-0 h-[100svh] flex items-start lg:items-center pt-32 lg:pt-20 pb-6">
        <div className="w-full grid lg:grid-cols-12 gap-6 lg:gap-14 items-center">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div className="flex items-center gap-4 text-sm font-semibold text-slate-400 tabular-nums">
              <span className="text-slate-900">{String(active + 1).padStart(2, '0')}</span>
              <span className="relative h-0.5 w-24 overflow-hidden rounded-full bg-slate-200">
                <motion.span style={{ scaleX: scrollYProgress }} className="absolute inset-0 origin-left bg-brand-orange" />
              </span>
              <span>{String(total).padStart(2, '0')}</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="mt-5"
              >
                <Text project={current} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl">
              {projects.map((p, i) => (
                <StageImage key={p.name} project={p} index={i} total={total} progress={scrollYProgress} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProjectsSection: React.FC = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const lang: Lang = language === 'en' ? 'en' : 'es';

  return (
    <section id="projects" className="py-24 md:py-32 bg-white relative overflow-x-clip">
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
          <ProjectScroll lang={lang} />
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

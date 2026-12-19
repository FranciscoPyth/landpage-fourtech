import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faArrowUpRightFromSquare, faCheck, faPlay } from '@fortawesome/free-solid-svg-icons';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations';
import { FloatingPaths } from './ui/background-paths';

type Lang = 'es' | 'en';

/** Qué se ve en el panel de cada proyecto. */
type Visual =
  | { kind: 'logo'; src: string; square?: boolean; plate?: string }
  | { kind: 'shot'; src: string }
  | { kind: 'ticket' };

interface Project {
  name: string;
  industry: Record<Lang, string>;
  summary: Record<Lang, string>;
  features: Record<Lang, string[]>;
  visual: Visual;
  link?: { href: string; label: Record<Lang, string> };
}

// Los sistemas de clientes van con el logo de la marca, sin link al sistema (tienen login).
// Consultores es privado y MesaYa se muestra con NDA: MesaYa va con una comanda de ejemplo.
const projects: Project[] = [
  {
    name: 'Cloro Super',
    industry: { es: 'Limpieza y piletas, Córdoba', en: 'Cleaning & pool supplies, Córdoba' },
    summary: {
      es: 'Sistema de ventas, stock y caja hecho a medida para su local, usable desde la compu o el celular.',
      en: 'Custom sales, inventory and cash system for their store, usable from desktop or phone.',
    },
    features: {
      es: ['Punto de venta con lector de código de barras', 'Conciliación automática de cobros de Mercado Pago', 'Carga de remitos con IA: foto, PDF o voz'],
      en: ['Point of sale with barcode scanner', 'Automatic Mercado Pago payment reconciliation', 'AI-powered delivery note entry: photo, PDF or voice'],
    },
    visual: { kind: 'logo', src: '/proyectos/cloro-super.png', square: true },
    link: {
      href: 'https://www.google.com/maps/place/CLORO+Super/@-31.3536565,-64.2495555,16z/data=!4m6!3m5!1s0x94329eb190e3e813:0xc99a410ae25f79c9!8m2!3d-31.3536565!4d-64.2495555',
      label: { es: 'Ver el comercio', en: 'See the store' },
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
    visual: { kind: 'logo', src: '/proyectos/lubriya.png' },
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
    visual: { kind: 'logo', src: '/proyectos/consultores-industriales.png', plate: '#F8F6EC' },
  },
  {
    name: 'MesaYa',
    industry: { es: 'Restaurantes, producto propio', en: 'Restaurants, our own product' },
    summary: {
      es: 'Nuestro sistema para restaurantes: los pedidos llegan a la cocina al instante y el mozo se libera para atender.',
      en: 'Our restaurant system: orders reach the kitchen instantly and waiters are free to focus on guests.',
    },
    features: {
      es: ['Pedidos directo a cocina, sin errores de anotación', 'Tiempo estimado real para cada pedido', 'Cuenta dividida y pago por transferencia'],
      en: ['Orders go straight to the kitchen, no note-taking errors', 'Real estimated time for every order', 'Split bills and payment by bank transfer'],
    },
    visual: { kind: 'ticket' },
  },
  {
    name: 'Cuocere',
    industry: { es: 'Alimentos saludables, tienda online', en: 'Healthy food, online store' },
    summary: {
      es: 'Tienda online con panel de administración propio, pensada para vender sin depender de terceros.',
      en: 'Online store with its own admin panel, built to sell without depending on third parties.',
    },
    features: {
      es: ['Catálogo, combos y carrito con pedido por WhatsApp', 'Conciliación de transferencias con Mercado Pago', 'Panel para gestionar productos, pedidos y precios'],
      en: ['Catalog, bundles and cart with WhatsApp checkout', 'Bank transfer reconciliation via Mercado Pago', 'Admin panel for products, orders and prices'],
    },
    visual: { kind: 'shot', src: '/proyectos/cuocere-captura.jpg' },
    link: { href: 'https://cuocere.shop/', label: { es: 'Ver la tienda', en: 'Visit the store' } },
  },
  {
    name: 'KioscoIA',
    industry: { es: 'Kioscos, producto propio', en: 'Convenience stores, our own product' },
    summary: {
      es: 'Nuestro sistema para kioscos: ventas, stock, fiados y caja, todo desde el celular.',
      en: 'Our system for convenience stores: sales, stock, credit and cash, all from a phone.',
    },
    features: {
      es: ['Compras cargadas con una foto del remito o un audio', 'Fiados con recordatorio por WhatsApp', 'Caja y márgenes al día, sin planillas'],
      en: ['Purchases entered from a photo or a voice note', 'Store credit with WhatsApp reminders', 'Cash and margins up to date, no spreadsheets'],
    },
    visual: { kind: 'shot', src: '/proyectos/kioscoia-captura.jpg' },
    link: { href: 'https://kioscoia.com/', label: { es: 'Conocer KioscoIA', en: 'Discover KioscoIA' } },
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


/** Las mismas líneas en movimiento del inicio. Memo para que no se reinicien al cambiar de proyecto. */
const Lines = React.memo(() => (
  <div className="absolute inset-0 opacity-60">
    <FloatingPaths position={1} />
    <FloatingPaths position={-1} />
  </div>
));

/** Comanda de ejemplo para MesaYa (no hay capturas públicas: el sistema se muestra con NDA). */
const KitchenTicket: React.FC<{ lang: Lang }> = ({ lang }) => {
  const es = lang === 'es';
  const items = es
    ? [['2', 'Milanesa napolitana'], ['1', 'Ensalada completa'], ['3', 'Agua sin gas']]
    : [['2', 'Breaded steak'], ['1', 'House salad'], ['3', 'Still water']];
  return (
    <div className="w-[min(18rem,80%)] rotate-[-2deg] scale-[0.72] sm:scale-100 rounded-2xl bg-white p-6 font-mono text-sm text-slate-800 shadow-[0_40px_80px_-30px_rgba(15,23,42,0.45)] ring-1 ring-black/5">
      <div className="flex items-baseline justify-between">
        <span className="text-lg font-bold">{es ? 'Mesa 7' : 'Table 7'}</span>
        <span className="text-xs text-slate-400">21:42</span>
      </div>
      <div className="my-4 border-t border-dashed border-slate-300" />
      <ul className="space-y-2">
        {items.map(([qty, item]) => (
          <li key={item} className="flex gap-3">
            <span className="font-bold">{qty}</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <div className="my-4 border-t border-dashed border-slate-300" />
      <div className="flex items-center justify-between font-sans">
        <span className="text-xs text-slate-500">{es ? 'Sale de cocina en' : 'Ready in'}</span>
        <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">12 min</span>
      </div>
    </div>
  );
};

/** Panel claro con las líneas del inicio y, encima, el logo, la captura o la comanda. */
const Panel: React.FC<{ project: Project; lang: Lang; className?: string }> = ({ project, lang, className = '' }) => {
  const v = project.visual;
  return (
    <div className={`relative overflow-hidden rounded-[2rem] bg-neutral-100 ring-1 ring-black/5 ${className}`}>
      <Lines />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={project.name}
          initial={{ opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(10px)' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 flex items-center justify-center p-8 md:p-12"
        >
          {v.kind === 'logo' &&
            (v.square ? (
              <img src={v.src} alt={`Logo de ${project.name}`} className="h-[55%] w-auto rounded-[1.75rem] shadow-[0_40px_80px_-30px_rgba(15,23,42,0.5)]" />
            ) : (
              <div style={{ backgroundColor: v.plate ?? '#ffffff' }} className="rounded-3xl px-8 py-7 md:px-12 md:py-10 shadow-[0_40px_80px_-30px_rgba(15,23,42,0.35)] ring-1 ring-black/5">
                <img src={v.src} alt={`Logo de ${project.name}`} className="h-14 md:h-20 w-auto" />
              </div>
            ))}
          {v.kind === 'shot' && (
            <img
              src={v.src}
              alt={`Captura de ${project.name}`}
              className="max-h-full w-full rounded-2xl object-cover object-top shadow-[0_40px_80px_-30px_rgba(15,23,42,0.5)] ring-1 ring-black/10"
            />
          )}
          {v.kind === 'ticket' && <KitchenTicket lang={lang} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

/** El nombre del proyecto entra letra por letra, igual que el título del inicio. */
const BigName: React.FC<{ name: string; animate: boolean }> = ({ name, animate }) => (
  <h4
    aria-label={name}
    className="font-bold tracking-tighter leading-[0.9] text-[clamp(3rem,6.6vw,7.25rem)] lg:whitespace-nowrap"
  >
    {name.split(' ').map((word, wi) => (
      <span key={wi} className="inline-block mr-[0.22em] last:mr-0 overflow-hidden pb-[0.08em] align-bottom">
        {word.split('').map((letter, li) => (
          <motion.span
            key={li}
            aria-hidden
            initial={animate ? { y: '100%', opacity: 0 } : false}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: wi * 0.08 + li * 0.025, type: 'spring', stiffness: 150, damping: 25 }}
            className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-neutral-900 to-neutral-700/80"
          >
            {letter}
          </motion.span>
        ))}
      </span>
    ))}
  </h4>
);

const Info: React.FC<{ project: Project; lang: Lang; features?: boolean }> = ({ project, lang, features = true }) => (
  <div>
    <p className="text-sm font-semibold text-brand-orange">{project.industry[lang]}</p>
    <p className="mt-3 text-lg text-slate-700 leading-relaxed max-w-[42ch]">{project.summary[lang]}</p>
    {features && (
      <ul className="mt-6 space-y-2.5 max-w-[42ch]">
        {project.features[lang].map((f) => (
          <li key={f} className="flex gap-3 text-[15px] text-slate-500">
            <span className="mt-[0.6em] h-px w-4 shrink-0 bg-slate-400" />
            {f}
          </li>
        ))}
      </ul>
    )}
    {project.link && (
      <a
        href={project.link.href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-slate-900 underline decoration-slate-300 underline-offset-[6px] hover:decoration-brand-orange transition-colors"
      >
        {project.link.label[lang]}
        <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-xs text-slate-400" />
      </a>
    )}
  </div>
);

/**
 * Proyectos contados con el scroll: la sección queda fija y cada tramo de scroll cambia de proyecto.
 * A la izquierda la lista (se puede tocar para saltar), a la derecha el panel y abajo el nombre gigante.
 * Con "reducir movimiento" se muestran uno debajo del otro, sin efecto.
 */
const ProjectScroll: React.FC<{ lang: Lang }> = ({ lang }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const total = projects.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.min(total - 1, Math.max(0, Math.floor(v * total * 0.999)));
    setActive((prev) => {
      if (prev !== next) setTouched(true);
      return next;
    });
  });

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / total) * run, behavior: 'smooth' });
  };

  if (reduce) {
    return (
      <div className="space-y-24">
        {projects.map((p) => (
          <div key={p.name}>
            <Panel project={p} lang={lang} className="aspect-[16/10]" />
            <div className="mt-8"><BigName name={p.name} animate={false} /></div>
            <div className="mt-6"><Info project={p} lang={lang} /></div>
          </div>
        ))}
      </div>
    );
  }

  const current = projects[active];

  return (
    <div ref={ref} style={{ height: `${total * 85}vh` }} className="relative">
      <div className="sticky top-0 h-[100svh] flex flex-col pt-32 pb-8 lg:pt-36 lg:pb-10">
        <div className="flex-1 min-h-0 grid lg:grid-cols-12 gap-6 lg:gap-12">
          <div className="hidden lg:flex lg:col-span-4 flex-col justify-between min-h-0">
            <ol className="space-y-1.5">
              {projects.map((p, i) => (
                <li key={p.name}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    className={`group flex items-center gap-3 text-left text-[15px] transition-colors ${
                      i === active ? 'text-slate-900 font-semibold' : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <span className={`h-px transition-all duration-500 ${i === active ? 'w-8 bg-brand-orange' : 'w-3 bg-slate-300 group-hover:w-5'}`} />
                    {p.name}
                  </button>
                </li>
              ))}
            </ol>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
              >
                <Info project={current} lang={lang} />
              </motion.div>
            </AnimatePresence>
          </div>
          <Panel project={current} lang={lang} className="lg:col-span-8 min-h-[14rem]" />
        </div>

        <div className="mt-6 lg:mt-8">
          <div className="flex gap-1.5 lg:hidden mb-4">
            {projects.map((p, i) => (
              <span key={p.name} className={`h-1 flex-1 rounded-full transition-colors ${i <= active ? 'bg-slate-900' : 'bg-slate-200'}`} />
            ))}
          </div>
          <BigName key={current.name} name={current.name} animate={touched} />
          <div className="lg:hidden mt-4">
            <AnimatePresence mode="wait">
              <motion.div key={current.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <Info project={current} lang={lang} features={false} />
              </motion.div>
            </AnimatePresence>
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

import React, { useEffect, useState } from 'react';
import { content, Lang } from '../../content/comercios';

// Las cuatro líneas del remito y cómo quedan en el stock. Son datos de demo (ferretería ficticia).
const lines = [
  { qty: '4 CJ', item: 'TORNILLO MAD. 4X50 X100', name: 'Tornillo madera 4×50', unit: 'cajas', before: '18', after: '22', delta: '+4' },
  { qty: '2 BL', item: 'TARUGO NYLON Nº6 X100', name: 'Tarugo nylon N° 6', unit: 'bolsas', before: '7', after: '9', delta: '+2' },
  { qty: '1 RL', item: 'CABLE UNIP. 2,5MM 100M', name: 'Cable unipolar 2,5 mm²', unit: 'm', before: '85,5', after: '185,5', delta: '+100' },
  { qty: '6 UN', item: 'LATEX INTERIOR 4 LT', name: 'Látex interior 4 L', unit: 'unid.', before: '3', after: '9', delta: '+6' },
];

const SCAN_MS = 1700;
const ROW_MS = 420;

/**
 * Un remito de papel que se "lee" y cuyos renglones pasan a la tabla de stock. Es el único momento
 * animado de la página: corre una vez al cargar y, con movimiento reducido, arranca en el estado final.
 */
const RemitoDemo: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = content[lang].hero;
  const [shown, setShown] = useState(0); // renglones ya pasados al stock
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setScanning(false);
      setShown(lines.length);
      return;
    }
    const timers: number[] = [];
    timers.push(window.setTimeout(() => setScanning(false), SCAN_MS));
    lines.forEach((_, i) => timers.push(window.setTimeout(() => setShown(i + 1), SCAN_MS + 250 + i * ROW_MS)));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <figure className="relative mx-auto w-full max-w-[34rem] pb-36">
      {/* El remito */}
      <div className="relative w-[88%] sm:w-[78%] -rotate-2 bg-papel text-brand-dark font-remito shadow-[0_18px_40px_-18px_rgba(23,43,54,0.45)] px-6 pt-6 pb-8 overflow-hidden">
        <div className="flex items-start justify-between gap-4 border-b border-dashed border-brand-dark/30 pb-3">
          <div>
            <p className="font-bold text-[15px] leading-tight">{t.remito.supplier}</p>
            <p className="text-[12px] text-brand-dark/70">CUIT 30-71234567-8</p>
          </div>
          <p className="text-[12px] text-right leading-tight">{t.remito.number}</p>
        </div>
        <div className="mt-3 grid grid-cols-[3.2rem_1fr] text-[12px] text-brand-dark/60">
          <span>{t.remito.qty}</span>
          <span>{t.remito.item}</span>
        </div>
        <ul className="mt-1 space-y-2 text-[13px]">
          {lines.map((l, i) => (
            <li
              key={l.item}
              className={`grid grid-cols-[3.2rem_1fr] transition-colors duration-300 ${i < shown ? 'text-brand-dark/35 line-through decoration-brand-orange decoration-2' : ''}`}
            >
              <span>{l.qty}</span>
              <span>{l.item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[11px] text-brand-dark/50">Recibí conforme ______________</p>
        {/* Línea de lectura */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-brand-orange/35 to-transparent ${scanning ? 'remito-scan' : 'opacity-0'}`}
        />
      </div>

      {/* El stock que se actualiza */}
      <div className="absolute right-0 bottom-0 w-[86%] sm:w-[72%] rounded-lg bg-white shadow-[0_24px_50px_-20px_rgba(23,43,54,0.55)] ring-1 ring-brand-dark/10">
        <div className="flex items-baseline justify-between px-4 pt-3 pb-2 border-b border-cemento">
          <p className="font-bold text-brand-dark [font-stretch:110%]">{t.stock.title}</p>
          <p className={`text-xs text-brand-teal transition-opacity duration-500 ${shown === lines.length ? 'opacity-100' : 'opacity-0'}`}>
            {t.stock.updated}
          </p>
        </div>
        <ul className="divide-y divide-cemento text-sm">
          {lines.map((l, i) => {
            const done = i < shown;
            return (
              <li key={l.name} className="flex items-center justify-between gap-3 px-4 py-2">
                <span className="text-brand-dark truncate">{l.name}</span>
                <span className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span
                    className={`rounded px-1.5 py-0.5 text-xs font-semibold bg-brand-orange/15 text-[#9a4b00] transition-all duration-300 ${done ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2'}`}
                  >
                    {l.delta}
                  </span>
                  <span className="w-[5.5rem] text-right font-semibold text-brand-dark">
                    {done ? l.after : l.before} <span className="font-normal text-brand-dark/60">{l.unit}</span>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <figcaption className="sr-only">{t.caption}</figcaption>
    </figure>
  );
};

export default RemitoDemo;

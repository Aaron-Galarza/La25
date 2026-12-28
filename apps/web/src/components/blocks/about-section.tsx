import { MapPin, Phone, Clock } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { DaySchedule } from '@/types';
import { BUSINESS_ADDRESS, BUSINESS_MAP_LINK, BUSINESS_MAP_EMBED, BUSINESS_PHONE, BUSINESS_PHONE_LINK } from '@/utils/constants';

export function AboutSection({ className = '', schedule = [] }: { className?: string; schedule?: DaySchedule[] }) {
  return (
    <section
      className={cn(
        'mx-auto mb-20 max-w-[1200px] rounded-3xl bg-white px-6 py-20 shadow-[0_10px_15px_rgba(0,0,0,0.1),0_4px_6px_rgba(0,0,0,0.05)] max-md:mb-12 max-md:px-6 max-md:py-10',
        className
      )}
    >
      <div className="flex gap-12 max-md:flex-col max-md:gap-8">
        <div className="flex-[2]">
          <h2 className="mb-6 font-[var(--font-montserrat)] text-[2.5rem] font-extrabold text-[#2d3748] max-md:text-center max-md:text-[1.6rem] max-md:leading-tight">
            BIENVENIDOS A LA25 · SABOR CASERO
          </h2>
          <div className="mb-8 space-y-4">
            <p className="font-[var(--font-open-sans)] text-[1.1em] leading-relaxed text-[#4a5568] max-md:text-left max-md:text-[1.05em]">
              Sandubas, hamburguesas, papas fritas, sándwiches de milanesa, cajas, empanadas y pizzas.
            </p>
          </div>
          <h3 className="mb-4 font-[var(--font-montserrat)] text-[1.8rem] font-bold text-brand-ink max-md:text-center">
            Delivery y take away
          </h3>
          <p className="font-[var(--font-open-sans)] text-[1.1em] leading-relaxed text-[#4a5568] max-md:text-left max-md:text-[1.05em]">
            Elegí tus favoritos de la carta para pedir a domicilio o retirar en el local.
          </p>
        </div>

        <div className="flex-1">
          <div className="rounded-2xl bg-white p-8 shadow-[0_10px_30px_rgba(0,0,0,0.1)]">
            <h3 className="mb-6 text-center font-[var(--font-montserrat)] text-[1.8rem] font-bold text-[#2d3748]">
              Contáctanos
            </h3>

            <div className="mb-6 space-y-5">
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDFDF5] text-brand-ink shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
                  <Phone size={20} />
                </span>
                <div>
                  <p className="font-[var(--font-open-sans)] text-sm text-[#4a5568]">
                    Consultas y pedidos{' '}
                    <a href={BUSINESS_PHONE_LINK} className="font-semibold text-brand-ink">
                      {BUSINESS_PHONE}
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDFDF5] text-brand-ink shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
                  <Clock size={20} />
                </span>
                <div>
                  <p className="mb-1 font-[var(--font-open-sans)] text-sm font-semibold text-[#4a5568]">
                    Horario de Atención:
                  </p>
                  <ul className="font-[var(--font-open-sans)] text-sm text-[#4a5568]">
                    {schedule.map(({ day, isStoreOpen, ranges }) => (
                      <li key={day}>
                        {day}{' · '}{isStoreOpen && ranges.length
                          ? ranges.map(({ open, close }) => open + ' a ' + close + (close < open ? ' del día siguiente' : '')).join(' / ')
                          : 'Cerrado'}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDFDF5] text-brand-ink shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
                  <MapPin size={20} />
                </span>
                <div>
                  <p className="font-[var(--font-open-sans)] text-sm text-[#4a5568]">
                    Ubicados en {BUSINESS_ADDRESS}{' '}
                    <a
                      href={BUSINESS_MAP_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-brand-ink hover:underline"
                    >
                      (Ver en Mapa)
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-4 overflow-hidden rounded-xl">
              <iframe
                src={BUSINESS_MAP_EMBED}
                width="100%"
                height="280"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Ubicación La25"
                className="max-md:h-[200px]"
              />
            </div>

            <a
              href={BUSINESS_MAP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 font-[var(--font-montserrat)] text-base font-bold uppercase text-black transition-all duration-200 hover:-translate-y-[2px] hover:bg-brand-hover"
            >
              Abrir en Maps
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17l9.2-9.2M17 17V7H7"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

import { cn } from '@/utils/cn';
import { Phone } from 'lucide-react';
import { BUSINESS_PHONE_LINK } from '@/utils/constants';

export function CTASection({ className = '' }: { className?: string }) {
  return (
    <section
      className={cn('mx-auto mb-20 max-w-[1200px] px-4 text-center', className)}
    >
      <div className="rounded-3xl bg-brand px-8 py-16 text-black shadow-[0_10px_15px_rgba(0,0,0,0.3)]">
        <h2 className="mb-4 font-[var(--font-montserrat)] text-[2.5em] font-extrabold max-md:text-[1.8em]">
          ¿Listo para pedir?
        </h2>
        <p className="mb-8 font-[var(--font-open-sans)] text-[1.2em] text-black/90 max-md:text-base">
          Hacé tu pedido para delivery o retiro en el local.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <a
            href="/menu"
            className="inline-block rounded-full border-2 border-black bg-transparent px-8 py-4 font-[var(--font-montserrat)] text-lg font-bold uppercase text-black transition-all duration-300 hover:-translate-y-[2px] hover:bg-black hover:text-brand"
          >
            Ver Menú
          </a>
          <a
            href={BUSINESS_PHONE_LINK}
            className="inline-flex items-center gap-2 rounded-full border-2 border-black bg-transparent px-8 py-4 font-[var(--font-montserrat)] text-lg font-bold uppercase text-black transition-all duration-300 hover:-translate-y-[2px] hover:bg-black hover:text-brand"
          >
            <Phone className="h-5 w-5" />
            Llamar
          </a>
        </div>
      </div>
    </section>
  );
}

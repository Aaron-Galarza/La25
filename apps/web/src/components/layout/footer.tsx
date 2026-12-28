'use client';

import { usePathname } from 'next/navigation';
import { MapPin, Phone } from 'lucide-react';
import { BUSINESS_ADDRESS, BUSINESS_MAP_LINK, BUSINESS_PHONE, BUSINESS_PHONE_LINK } from '@/utils/constants';

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin/cocina') || pathname.startsWith('/admin/pos')) return null;
  return (
    <footer className="bg-[#1a1a1a] text-gray-200 py-6 px-6 md:px-12">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center md:items-start gap-6 md:gap-4">

        <div className="flex flex-col items-center gap-2 md:items-start">
          <h3 className="text-base font-bold text-brand">Contacto</h3>
          <div className="flex gap-4 text-gray-100">
            <a href={BUSINESS_PHONE_LINK} className="transition-colors hover:text-brand" aria-label="Llamar a La25">
              <Phone size={20} />
            </a>
            <a href={BUSINESS_MAP_LINK} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-brand" aria-label="Ver ubicación en el mapa">
              <MapPin size={20} />
            </a>
          </div>
          <a href={BUSINESS_PHONE_LINK} className="text-sm font-medium tracking-wide hover:text-brand">{BUSINESS_PHONE}</a>
        </div>

        {/* Columna Central: Derechos Reservados */}
        <div className="flex flex-col items-center text-center gap-0.5 text-sm text-gray-400 md:mt-8">
          <p>Todos los derechos reservados.</p>
          <p>La25 · Sabor casero</p>
        </div>

        <div className="flex max-w-sm flex-col items-center gap-0.5 text-center text-sm md:items-end md:text-right">
          <h3 className="text-base font-bold text-brand">Dónde encontrarnos</h3>
          <address className="not-italic text-gray-300">
            <a href={BUSINESS_MAP_LINK} target="_blank" rel="noopener noreferrer" className="hover:text-brand">{BUSINESS_ADDRESS}</a>
          </address>
        </div>

      </div>
    </footer>
  );
}

'use client';

import { MediaImage } from '@/components/common/MediaImage';

import { useState } from 'react';
import { fetchGalleryImages } from '@/services/admin.service';
import type { GalleryImage } from '@/types';

interface GalleryImagePickerProps {
  purpose: 'product' | 'banner';
  onSelect: (url: string) => void;
}

export function GalleryImagePicker({ purpose, onSelect }: GalleryImagePickerProps) {
  const [open, setOpen] = useState(false);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function load(next?: string) {
    setLoading(true);
    setError('');
    try {
      const page = await fetchGalleryImages({ purpose, cursor: next, limit: 12 });
      const usable = (page.images as GalleryImage[]).filter((image) => purpose === 'banner' || image.format !== 'gif');
      setImages((previous) => next ? [...previous, ...usable] : usable);
      setCursor(page.nextCursor);
    } catch {
      setError('No se pudo cargar la galería.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={() => { setOpen(!open); if (!open) void load(); }} aria-expanded={open} className="rounded-lg border px-3 py-1.5 text-sm font-semibold text-brand-ink">
        {open ? 'Cerrar galería' : 'Elegir de la galería'}
      </button>
      {open && (
        <div className="mt-2 rounded-lg border border-neutral-200 p-2">
          {error && <p className="text-sm text-red-700">{error}</p>}
          {!loading && !images.length && !error && <p className="text-sm text-neutral-600">No hay imágenes compatibles en esta página.</p>}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {images.map(({ id, name, url }) => (
              <button key={id} type="button" onClick={() => { onSelect(url); setOpen(false); }} title={name} className="min-w-0 overflow-hidden rounded-lg border text-left hover:border-brand-ink">
                <MediaImage width={160} height={160} src={url} alt="" loading="lazy" className="aspect-square w-full bg-neutral-100 object-contain" />
                <span className="block truncate p-1 text-xs">{name}</span>
              </button>
            ))}
          </div>
          {loading && <p role="status" className="mt-2 text-sm text-neutral-600">Cargando imágenes…</p>}
          {cursor && <button type="button" disabled={loading} onClick={() => void load(cursor)} className="mt-2 text-sm font-semibold text-brand-ink">Cargar más</button>}
        </div>
      )}
    </div>
  );
}

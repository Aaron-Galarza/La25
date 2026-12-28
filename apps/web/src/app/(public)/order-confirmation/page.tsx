'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ordersService } from '@/services/orders.service';
import { useOrderConfirmStore } from '@/stores/order-confirm.store';
import { Order } from '@/types';
import { OrderTicket } from '@/components/common/OrderTicket';
import { CheckCircle } from 'lucide-react';

function OrderConfirmation({ orderId }: { orderId: string }) {
  const stored = useOrderConfirmStore((state) => state.lastOrder?._id === orderId ? state.lastOrder : null);
  const [fetched, setFetched] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const order = stored ?? fetched;
  const loading = !order && !error;

  useEffect(() => {
    if (stored) return;
    let current = true;
    ordersService.getOrder(orderId)
      .then((next) => { if (current) setFetched(next); })
      .catch(() => { if (current) setError('No pudimos cargar tu pedido'); });
    return () => { current = false; };
  }, [orderId, stored]);

  if (loading) {
    return (
      <div className="cart-bg min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand border-t-transparent" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="cart-bg min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-xl font-bold text-brand-ink mb-4">{error || 'Pedido no encontrado'}</h1>
        <Link href="/" className="inline-block bg-brand text-black px-6 py-2 rounded-full font-bold hover:bg-brand-hover">Volver al menu</Link>
      </div>
    );
  }

  return (
    <div className="cart-bg min-h-screen p-4 py-8">
      <div className="text-center mb-8">
        <CheckCircle size={48} className="mx-auto mb-2 text-green-500" />
        <h1 className="text-3xl font-extrabold text-green-600 font-[var(--font-montserrat)] mb-2">Gracias por tu pedido!</h1>
        <p className="text-[#757575]">El local recibió tu pedido.</p>
      </div>

      <OrderTicket order={order} />

      <div className="max-w-md mx-auto mt-6">
        <Link href="/" className="w-full block text-center bg-brand text-black py-3 rounded-full font-bold hover:bg-brand-hover">
          Volver al menu
        </Link>
      </div>
    </div>
  );
}

function ConfirmationContent() {
  const orderId = useSearchParams().get('orderId');
  return orderId ? <OrderConfirmation key={orderId} orderId={orderId} /> : (
    <div className="cart-bg flex min-h-screen flex-col items-center justify-center p-4">
      <h1 className="mb-4 text-xl font-bold text-brand-ink">Pedido no encontrado</h1>
      <Link href="/" className="rounded-full bg-brand px-6 py-2 font-bold text-black">Volver al menú</Link>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div className="cart-bg min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-brand border-t-transparent" /></div>}>
      <ConfirmationContent />
    </Suspense>
  );
}

import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { banners, catalog, extras } from './la25-menu';

interface Entry {
  _id: string;
  title?: string;
  name?: string;
  category?: string | { _id: string };
  pizzaMitades?: object;
}

interface ApiResult<T> { data: T; error?: string }

async function seed() {
  const origin = new URL(process.env.LA25_API_URL || 'http://localhost:4025');
  if (origin.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(origin.hostname)) {
    throw new Error('Usá una URL HTTPS para cargar datos en una API remota.');
  }
  const email = process.env.LA25_ADMIN_EMAIL;
  const password = process.env.LA25_ADMIN_PASSWORD;
  const admin = email && password
    ? { email, password }
    : JSON.parse(await readFile(process.env.LA25_ADMIN_FILE || '.local/admin.json', 'utf8'));

  const login = await fetch(new URL('/api/users/login', origin), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(admin),
    redirect: 'error',
  });
  if (!login.ok) throw new Error('No se pudo iniciar sesión en el backend de La25.');
  const { data: { token } } = await login.json() as ApiResult<{ token: string }>;

  async function request<T>(path: string, method = 'GET', payload?: object): Promise<T> {
    const response = await fetch(new URL('/api' + path, origin), {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: payload ? JSON.stringify(payload) : undefined,
      redirect: 'error',
    });
    const result = await response.json() as ApiResult<T>;
    if (!response.ok) throw new Error(method + ' ' + path + ': ' + (result.error || response.status));
    return result.data;
  }

  const [categories, products, additionals, storedBanners, config] = await Promise.all([
    request<Entry[]>('/categories/admin/all'), request<Entry[]>('/products/admin/all'),
    request<Entry[]>('/additionals/admin/all'), request<Entry[]>('/banners/admin/all'),
    request<{ dailySchedule?: unknown[] }>('/config/status'),
  ]);
  const ids = new Map<string, string>();
  const pizzaFlavors: { id: string; price: number }[] = [];
  let productCount = 0;

  for (const [order, section] of catalog.entries()) {
    const category = categories.find((entry) => entry.name === section.name)
      ?? await request<Entry>('/categories/admin', 'POST', { name: section.name, order, active: true });
    ids.set(section.name, category._id);
    for (const [order, [title, price, description]] of section.products.entries()) {
      const existing = products.find((entry) => entry.title === title && categoryId(entry) === category._id);
      const product = existing ?? await request<Entry>('/products/admin', 'POST', {
        title, price, description, category: category._id, order, active: true,
      });
      if (section.name === 'Pizzas') pizzaFlavors.push({ id: product._id, price: Number(price) });
      productCount++;
    }
  }

  if (!products.some((product) => categoryId(product) === ids.get('Pizzas') && product.pizzaMitades)) {
    await request('/products/admin', 'POST', {
      title: 'Pizza miti miti', description: 'Mitad y mitad. Elegí dos sabores de la carta.',
      category: ids.get('Pizzas'), price: Math.min(...pizzaFlavors.map(({ price }) => price)),
      active: true, tipoProducto: 'configurable', pizzaMitades: { sabores: pizzaFlavors.map(({ id }) => id) },
    });
  }

  for (const extra of extras) {
    const { title, price } = extra;
    if (additionals.some((entry) => entry.title === title)) continue;
    const category = 'category' in extra ? ids.get(extra.category) : undefined;
    await request('/additionals/admin', 'POST', { title, price, categories: category ? [category] : [], active: true });
  }

  for (const [order, banner] of banners.entries()) {
    if (storedBanners.some((entry) => entry.title === banner.title)) continue;
    await request('/banners/admin', 'POST', { ...banner, order, active: true, ctaText: 'Ver menú' });
  }

  if (!config.dailySchedule?.length) {
    const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    await request('/config/schedule', 'PUT', { dailySchedule: days.map((day) => ({
      day, isStoreOpen: day !== 'Martes', ranges: day === 'Martes' ? [] : [{ open: '21:00', close: '00:30' }],
    })) });
  }

  console.log(ids.size + ' categorías, ' + productCount + ' productos base, pizza miti miti, ' + extras.length + ' adicionales y ' + banners.length + ' banners disponibles.');
}

function categoryId(entry: Entry) {
  return typeof entry.category === 'string' ? entry.category : entry.category?._id;
}

seed().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Error al cargar La25.');
  process.exitCode = 1;
});

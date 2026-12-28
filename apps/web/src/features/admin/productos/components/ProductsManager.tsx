'use client';

import { MediaImage } from '@/components/common/MediaImage';

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchAdminCategories, fetchAdminProducts, fetchAdminOptionGroups, createProduct, updateProduct, toggleProductActive, deleteProduct, uploadGalleryImage } from '@/services/admin.service';
import { Product, Category, HalfPizzaPricing, PizzaMitades, OptionGroup } from '@/types';
import { formatCurrency } from '@/utils/format';
import { Plus, Pencil, Trash2, Power, PowerOff, Package, Upload } from 'lucide-react';
import { errorMessage } from '@/services/api';
import { useToast } from '@/hooks/useToast';
import { GalleryImagePicker } from '@/features/admin/galeria/components/GalleryImagePicker';
import { Hint } from '@/features/admin/components/Hint';
import { PRODUCT_IMAGE, describeLimits, validateImageFile } from '@/utils/image';

export function ProductsManager({ groupsVersion }: { groupsVersion: number }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [optionGroups, setOptionGroups] = useState<OptionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const { error, msg, showError, showMsg } = useToast();
  const [filterCat, setFilterCat] = useState('');

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [stock, setStock] = useState(0);
  const [controlStock, setControlStock] = useState(false);
  const [tipoProducto, setTipoProducto] = useState<'simple' | 'configurable'>('simple');
  const [pizzaMitades, setPizzaMitades] = useState<PizzaMitades>();
  const [groupIds, setGroupIds] = useState<string[]>([]);
  const [preservedSteps, setPreservedSteps] = useState<Product['gruposOpciones']>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchAdminOptionGroups().then(setOptionGroups).catch(() => showError('Error al actualizar los grupos'));
  }, [groupsVersion, showError]);

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const problem = await validateImageFile(file, PRODUCT_IMAGE);
      if (problem) {
        showError(problem);
        if (fileRef.current) fileRef.current.value = '';
        return;
      }
      const fd = new FormData();
      fd.append('image', file);
      fd.append('title', title || file.name);
      fd.append('purpose', 'product');
      const uploaded = await uploadGalleryImage(fd);
      setImage(uploaded.url);
      showMsg('Foto lista: ya quedó cargada y optimizada');
    } catch (err) {
      showError(errorMessage(err, 'Error al subir la foto'));
    }
    finally { setUploading(false); }
  };

  const load = useCallback(() => Promise.all([fetchAdminProducts(), fetchAdminCategories()]).then(([products, categories]) => { setProducts(products); setCategories(categories); })
    .catch(() => showError('Error al cargar'))
    .finally(() => setLoading(false)), [showError]);

  useEffect(() => { void load(); }, [load]);

  const reset = () => {
    setTitle(''); setPrice(''); setDescription(''); setImage(''); setCategoryId(''); setStock(0); setControlStock(false);
    setTipoProducto('simple'); setPizzaMitades(undefined); setGroupIds([]); setPreservedSteps([]); setEditingId(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const toggleGroup = (id: string) => {
    setGroupIds((prev) => (prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pizzaMitades && tipoProducto === 'configurable' && !groupIds.length) { showError('Asigná al menos un paso'); return; }
    if (!categoryId) { showError('Selecciona una categoria'); return; }
    if (image && /\.gif(\?|#|$)/i.test(image)) { showError('Los GIF solo se permiten en el banner. Usá una imagen JPG, PNG o WEBP.'); return; }
    try {
      const payload: Record<string, unknown> = {
        title, price: parseFloat(price), description, image, category: categoryId, controlStock, stock, tipoProducto,
      };
      if (pizzaMitades) {
        payload.pizzaMitades = pizzaMitades;
        payload.gruposOpciones = [];
      } else if (tipoProducto === 'configurable') {
        payload.gruposOpciones = groupIds.map((grupo, orden) => {
          const previous = preservedSteps?.find((step) => (typeof step.grupo === 'string' ? step.grupo : step.grupo?._id) === grupo);
          return { ...previous, grupo, orden };
        });
      } else {
        payload.gruposOpciones = [];
      }
      if (editingId) {
        await updateProduct(editingId, payload);
        showMsg('Producto actualizado');
      } else {
        await createProduct(payload);
        showMsg('Producto creado');
      }
      reset(); load();
    } catch (err) { showError(errorMessage(err, 'Error')); }
  };

  const edit = (p: Product) => {
    setTitle(p.title || p.name);
    setPrice(String(p.price));
    setDescription(p.description || '');
    setImage(p.image || p.imageUrl || '');
    setPizzaMitades(p.pizzaMitades);
    setCategoryId(typeof p.category === 'object' ? p.category?._id ?? '' : String(p.category));
    setStock(p.controlStock === true ? (p.stock ?? 0) : 0);
    setControlStock(p.controlStock === true);
    setTipoProducto((p.tipoProducto as 'simple' | 'configurable') || 'simple');
    const steps = [...(p.gruposOpciones || [])].sort((a, b) => a.orden - b.orden);
    setPreservedSteps(steps);
    setGroupIds(steps.flatMap(({ grupo }) => typeof grupo === 'string' ? [grupo] : grupo?._id ? [grupo._id] : []));
    setEditingId(p._id);
  };

  const toggle = async (id: string) => { try { await toggleProductActive(id); load(); } catch (err) { showError(errorMessage(err, 'Error')); } };
  const del = async (id: string) => {
    if (!confirm('Eliminar producto?')) return;
    try { await deleteProduct(id); load(); showMsg('Producto eliminado'); } catch { showError('Error'); }
  };

  const filtered = filterCat ? products.filter((p) => {
    const cid = typeof p.category === 'object' ? p.category?._id ?? '' : String(p.category);
    return cid === filterCat;
  }) : products;

  const getCatName = (p: Product) => {
    if (typeof p.category === 'object' && p.category) return p.category.name || '';
    const cat = categories.find((c) => c._id === p.category);
    return cat?.name || '';
  };

  if (loading) return <p className="text-[#757575] text-sm">Cargando productos...</p>;

  return (
    <div className="bg-white rounded-lg p-4 shadow-md">
      <h2 className="text-lg font-bold mb-4 font-[var(--font-montserrat)] text-[#212121] flex items-center gap-2"><Package size={18} /> Productos</h2>
      {error && <p className="text-red-600 mb-3 text-sm">{error}</p>}
      {msg && <p className="text-green-600 mb-3 text-sm">{msg}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulario - izquierda */}
        <form onSubmit={submit} className="space-y-3">
          <h3 className="font-semibold text-[#212121] flex items-center gap-2 text-sm">
            {editingId ? <Pencil size={14} /> : <Plus size={14} />} {editingId ? 'Editar producto' : 'Nuevo producto'}
          </h3>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#212121]">
              Nombre del producto <Hint>Es el nombre que ve el cliente en el menú.</Hint>
            </label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nombre del producto" required
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-brand focus:outline-none" />
          </div>

          <div hidden={Boolean(pizzaMitades)}>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#212121]">
              Precio base <Hint>Precio sin contar los ingredientes que el cliente agregue.</Hint>
            </label>
            <input type="number" value={price} readOnly={Boolean(pizzaMitades)} onChange={(e) => setPrice(e.target.value)} placeholder="Ej: 7799" required min={1} step="0.01"
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-brand focus:outline-none" />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#212121]">
              Descripción <Hint>Texto corto que aparece debajo del nombre.</Hint>
            </label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descripción (opcional)" rows={2}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-brand focus:outline-none resize-none" />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#212121]">
              Foto del producto <Hint>Subila desde tu equipo o pegá el link (URL). {describeLimits(PRODUCT_IMAGE)} Los GIF no se permiten en productos, solo en el banner.</Hint>
            </label>
            <div className="flex flex-col gap-2">
              <input type="file" ref={fileRef} onChange={handleImageFile} accept={PRODUCT_IMAGE.accept} disabled={uploading} title="Subir foto del producto"
                className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-brand-soft file:text-brand-ink" />
              <div className="flex items-center gap-2">
                <Upload size={14} className="shrink-0 text-[#757575]" />
                <input type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..."
                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-brand focus:outline-none" />
              </div>
              <GalleryImagePicker purpose="product" onSelect={setImage} />
              {uploading && <span className="text-xs text-[#757575]">Subiendo y optimizando...</span>}
              {image && (
                <div className="aspect-[6/5] w-40 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                  <MediaImage width={200} height={170} src={image} alt="Vista previa" className="h-full w-full object-cover" loading="lazy" />
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#212121]">
              Categoría <Hint>Sección del menú donde aparece el producto.</Hint>
            </label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-brand focus:outline-none">
              <option value="">Seleccionar categoría</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm text-[#212121]">
            <input type="checkbox" checked={controlStock} onChange={(e) => setControlStock(e.target.checked)} className="accent-brand-ink" /> Controlar stock
            <Hint>Si lo activás, se descuenta con cada venta y se bloquea al llegar a 0.</Hint>
          </label>
          {controlStock && (
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#212121]">
                Unidades disponibles <Hint>Cantidad que se puede vender ahora.</Hint>
              </label>
              <input type="number" value={stock} onChange={(e) => setStock(Number(e.target.value))} placeholder="Stock disponible" min={0}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-brand focus:outline-none" />
            </div>
          )}

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#212121]">
              Tipo de producto <Hint>Simple: se agrega directo. Configurable: el cliente elige ingredientes antes de agregarlo.</Hint>
            </label>
            <select value={tipoProducto} disabled={Boolean(pizzaMitades)} onChange={(e) => setTipoProducto(e.target.value as 'simple' | 'configurable')}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-brand focus:outline-none">
              <option value="simple">Simple (sin pasos)</option>
              <option value="configurable">Configurable (con pasos)</option>
            </select>
          </div>

          {!pizzaMitades && tipoProducto === 'configurable' && (
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#212121]">
                Pasos que debe completar <Hint>El cliente los ve en un asistente. El número indica el orden: se arma según el orden en que tocás cada uno.</Hint>
              </label>
              <div className="flex flex-wrap gap-1 max-h-[140px] overflow-y-auto p-2 border rounded-lg">
                {optionGroups.length === 0 && <p className="text-[11px] text-[#757575]">No hay grupos creados.</p>}
                {optionGroups.map((g) => (
                  <button type="button" key={g._id} onClick={() => toggleGroup(g._id)}
                    className={`px-2 py-1 rounded-full text-xs font-semibold transition ${
                      groupIds.includes(g._id) ? 'bg-brand text-black' : 'bg-gray-100 text-[#757575] hover:bg-gray-200'
                    }`}>
                    {g.nombre}{groupIds.includes(g._id) ? ` (${groupIds.indexOf(g._id) + 1})` : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          {pizzaMitades && (
            <div className="space-y-2 rounded-lg border border-neutral-200 p-3">
              <p className="text-sm font-semibold">Pizza mitad y mitad · {pizzaMitades.sabores.length} sabores vinculados</p>
              <label className="block text-sm font-semibold" htmlFor="half-pizza-pricing">Cómo se cobra</label>
              <select
                id="half-pizza-pricing"
                value={pizzaMitades.regla ?? ''}
                onChange={(event) => {
                  const regla = event.target.value as HalfPizzaPricing | '';
                  setPizzaMitades({ ...pizzaMitades, regla: regla || undefined });
                }}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="">Sin precio confirmado · visible sin venta</option>
                <option value="mas-cara">Precio de la pizza más cara</option>
                <option value="promedio">Promedio de los dos precios</option>
              </select>
            </div>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={uploading} className="px-6 py-2 bg-brand text-black rounded-lg font-bold hover:bg-brand-hover text-sm">
              {editingId ? 'Actualizar' : 'Crear producto'}
            </button>
            {editingId && <button type="button" onClick={reset} className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg text-sm">Cancelar</button>}
          </div>
        </form>

        {/* Lista de productos - derecha */}
        <div className="flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm text-[#212121]">Tus Productos</h3>
            <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:border-brand focus:outline-none">
              <option value="">Todas las categorias</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[400px] pr-1">
            {filtered.length === 0 && <p className="text-[#757575] text-sm">No hay productos</p>}
            {filtered.map((p) => (
              <div key={p._id} className={`flex items-center gap-3 p-3 border-2 rounded-lg ${p.active !== false && p.isActive !== false ? 'border-gray-200' : 'border-gray-200 opacity-50'}`}>
                {p.image && <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0"><MediaImage width={200} height={170} src={p.image} alt="" className="h-full w-full object-cover" loading="lazy" /></div>}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-xs text-[#212121] truncate">{p.title || p.name}</p>
                    {p.controlStock === true && (
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${(p.stock ?? 0) > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        Stock: {p.stock ?? 0}
                      </span>
                    )}
                    {p.tipoProducto === 'configurable' && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 bg-[#F2EEE9] text-brand-ink">Con pasos</span>
                    )}
                  </div>
                  <p className="text-[10px] text-[#757575]">{getCatName(p)} · {p.pizzaMitades ? (p.pizzaMitades.regla ? 'Según los sabores' : 'Precio por confirmar') : formatCurrency(p.price)}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => toggle(p._id)} className={`p-1 rounded text-white text-xs ${p.active !== false && p.isActive !== false ? 'bg-green-600' : 'bg-gray-400'}`}>
                    {p.active !== false && p.isActive !== false ? <Power size={11} /> : <PowerOff size={11} />}
                  </button>
                  <button onClick={() => edit(p)} className="p-1 bg-blue-600 text-white rounded"><Pencil size={11} /></button>
                  <button onClick={() => del(p._id)} className="p-1 bg-red-600 text-white rounded"><Trash2 size={11} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

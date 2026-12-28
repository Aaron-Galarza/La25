import type { CreateOrderInput } from './orders.schema';
import type { IOrderItem } from './orders.model';
import { ProductModel } from '../products/products.model';
import { GROUP_POPULATE } from '../products/products.service';
import { resolveProductConfiguration } from '../products/productConfig.resolver';
import { validateProductConfiguration } from '../products/productOptions.service';
import { CategoriaModel } from '../categories/categories.model';
import { AdicionalModel } from '../additionals/additionals.model';
import { AppError } from '../../utils/appError';

export async function priceOrderItems(input: CreateOrderInput['items']) {
  const productIds = [...new Set(input.map(({ productId }) => productId))];
  const addonIds = [...new Set(input.flatMap((item) => item.additionals.map(({ addonId }) => addonId)))];
  const [products, addons] = await Promise.all([
    ProductModel.find({ _id: { $in: productIds }, active: true }),
    AdicionalModel.find({ _id: { $in: addonIds }, active: true }).lean(),
  ]);
  if (products.length !== productIds.length || addons.length !== addonIds.length) {
    throw new AppError('Algunos productos o adicionales ya no están disponibles', 400);
  }

  const categories = await CategoriaModel.find({ _id: { $in: products.map((product) => product.category) }, active: true }).select('_id').lean();
  const allowed = new Set(categories.map(({ _id }) => String(_id)));
  await ProductModel.populate(products.filter((p) => p.tipoProducto === 'configurable' && !p.pizzaMitades), GROUP_POPULATE);

  const productById = new Map(products.map((product) => [String(product._id), product]));
  const addonById = new Map(addons.map((addon) => [String(addon._id), addon]));
  const configs = new Map<string, ReturnType<typeof resolveProductConfiguration>>();
  const items: IOrderItem[] = [];
  let subtotal = 0;

  for (const line of input) {
    const product = productById.get(line.productId)!;
    const category = String(product.category);
    if (!allowed.has(category)) throw new AppError('Uno de los productos ya no está disponible', 400);

    let configuration = configs.get(line.productId);
    if (!configuration) {
      configuration = resolveProductConfiguration(product);
      configs.set(line.productId, configuration);
    }
    const { ingredientes, precioIngredientes, precioMitades } = validateProductConfiguration(await configuration, line.ingredientes);
    const price = precioMitades ?? product.price + precioIngredientes;
    const additionals = line.additionals.map(({ addonId, quantity }) => {
      const addon = addonById.get(addonId)!;
      if (addon.categories?.length && !addon.categories.some((id) => String(id) === category)) {
        throw new AppError('El adicional ' + addon.title + ' no se ofrece para este producto', 400);
      }
      return { addonId, name: addon.title, price: addon.price, quantity };
    });

    subtotal += price * line.quantity + additionals.reduce((total, addon) => total + addon.price * addon.quantity, 0);
    items.push({ productId: line.productId, title: product.title, price, quantity: line.quantity, ingredientes, additionals });
  }

  return { items, subtotal: Math.round(subtotal * 100) / 100 };
}

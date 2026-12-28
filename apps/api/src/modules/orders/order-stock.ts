import { ProductModel } from '../products/products.model';
import { AppError } from '../../utils/appError';

export interface StockLine {
  productId: string;
  quantity: number;
}

export async function reserveStock(items: StockLine[]): Promise<StockLine[]> {
  const quantities = new Map<string, number>();
  for (const { productId, quantity } of items) {
    quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
  }
  const products = await ProductModel.find({ _id: { $in: [...quantities.keys()] }, controlStock: true }).select('title');
  const reserved: StockLine[] = [];
  try {
    for (const product of products) {
      const productId = String(product._id);
      const quantity = quantities.get(productId)!;
      const result = await ProductModel.updateOne(
        { _id: productId, controlStock: true, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
      );
      if (!result.modifiedCount) throw new AppError('Stock insuficiente para ' + product.title, 400);
      reserved.push({ productId, quantity });
    }
    return reserved;
  } catch (error) {
    await releaseStock(reserved);
    throw error;
  }
}

export async function releaseStock(items: StockLine[], legacy = false) {
  if (items.length === 0) return;
  await ProductModel.bulkWrite(items.map(({ productId, quantity }) => ({
    updateOne: {
      filter: legacy ? { _id: productId, controlStock: true } : { _id: productId },
      update: { $inc: { stock: quantity } },
    },
  })));
}

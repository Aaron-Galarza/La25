import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { BannerModel } from '../banners/banners.model';
import { ProductModel } from '../products/products.model';
import { ConfigModel } from '../config/config.model';
import { AppError } from '../../utils/appError';
import {
  GALLERY_DELIVERY_FORMAT,
  GALLERY_FOLDER,
  GALLERY_PAGE_SIZE,
  GALLERY_MAX_PAGE_SIZE,
} from '../../constants';
import {
  buildTransformation,
  checkDimensions,
  cleanName,
  detectImageFormat,
  isFormatAllowed,
  GalleryPurpose,
  PURPOSE_LABELS,
} from './gallery.utils';

// ============================================================
// Galería: las imágenes viven en Cloudinary (no en Mongo), así que no hay
// colección que migrar. La API solo lista, sube, renombra y borra.
//
// El archivo original se guarda UNA vez y la optimización (webp + proporción
// 6:5 para productos) se pide por URL: Cloudinary genera el derivado la primera
// vez y lo sirve cacheado desde su CDN. Así no se paga dos veces por lo mismo.
// ============================================================

export interface GalleryImage {
  id: string;
  name: string;
  url: string;
  createdAt?: string;
  bytes?: number;
  format?: string;
  width?: number;
  height?: number;
}

export interface GalleryPage {
  images: GalleryImage[];
  nextCursor: string | null;
  /** Total de imágenes en la galería (aproximado, lo informa Cloudinary). */
  totalCount?: number;
}

interface CloudinaryResource {
  public_id: string;
  context?: { custom?: { caption?: string } };
  created_at: string;
  bytes: number;
  format?: string;
  width?: number;
  height?: number;
}

let configured = false;

const ensureConfig = (): void => {
  if (configured) return;

  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new AppError('Configuración de Cloudinary incompleta', 500);
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });

  configured = true;
};

const cloudinaryFailure = (error: unknown, action: string): AppError => {
  const err = error as {
    http_code?: number;
    statusCode?: number;
    message?: string;
    error?: { message?: string; http_code?: number; statusCode?: number };
  };
  const code = err?.http_code ?? err?.statusCode ?? err?.error?.http_code ?? err?.error?.statusCode;
  const detail = err?.error?.message || err?.message || 'Error desconocido';
  console.error(`[gallery] Cloudinary ${action} failed (${code ?? 'sin código'}): ${detail}`);

  const authError =
    code === 401 ||
    code === 403 ||
    /unknown api_key|api_secret|mismatch|invalid (api|credentials|signature)|unauthorized|signature/i.test(detail);
  if (authError) {
    return new AppError(
      'Cloudinary rechazó las credenciales. Verificá CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en el servidor.',
      502
    );
  }
  if (!code) {
    return new AppError('No se pudo conectar con Cloudinary. Intentá nuevamente en unos minutos.', 502);
  }
  return new AppError('Cloudinary no pudo completar la operación. Intentá nuevamente.', 502);
};

const friendlyName = (publicId: string): string => publicId.split('/').pop() || publicId;

const scopedId = (raw: string): string => {
  const parts = raw.split('/');
  const id = parts[parts.length - 1] || '';
  if (!/^[a-zA-Z0-9_-]+$/.test(id) || (parts.length !== 1 && (parts.length !== 2 || parts[0] !== GALLERY_FOLDER))) {
    throw new AppError('Id de imagen inválido', 400);
  }
  return GALLERY_FOLDER + '/' + id;
};

const isDuplicateError = (error: unknown): boolean => {
  const err = error as { http_code?: number; message?: string };
  return err?.http_code === 409 || /already exists/i.test(String(err?.message || ''));
};

/** URL de entrega optimizada (Cloudinary la genera y cachea en su CDN). */
const deliveryUrl = (publicId: string, purpose: GalleryPurpose, animated: boolean): string =>
  cloudinary.url(publicId, {
    secure: true,
    resource_type: 'image',
    transformation: buildTransformation(purpose, animated),
    ...(animated ? {} : { format: GALLERY_DELIVERY_FORMAT }),
  });

const toGalleryImage = (resource: CloudinaryResource, purpose: GalleryPurpose = 'product'): GalleryImage => {
  const animated = resource.format === 'gif';

  return {
    id: resource.public_id,
    name: resource.context?.custom?.caption || friendlyName(resource.public_id),
    url: deliveryUrl(resource.public_id, purpose, animated),
    createdAt: resource.created_at,
    bytes: resource.bytes,
    format: animated ? 'gif' : GALLERY_DELIVERY_FORMAT,
    width: resource.width,
    height: resource.height,
  };
};

const runUpload = (file: Express.Multer.File, publicId: string, caption: string): Promise<UploadApiResponse> =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: GALLERY_FOLDER,
        public_id: publicId,
        context: { caption },
        unique_filename: false,
        overwrite: false,
        resource_type: 'image',
      },
      (error, uploadResult) => {
        if (error || !uploadResult) {
          reject(error || new AppError('No se pudo subir la imagen', 500));
        } else {
          resolve(uploadResult);
        }
      }
    );
    stream.end(file.buffer);
  });

export const GalleryService = {
  validateUpload(file: Express.Multer.File, purpose: GalleryPurpose): void {
    const format = detectImageFormat(file.buffer);

    if (!isFormatAllowed(format, purpose)) {
      throw new AppError(
        `Formato no permitido. Se aceptan ${PURPOSE_LABELS[purpose]}.`,
        400
      );
    }
  },

  uploadImage: async (
    file: Express.Multer.File,
    title?: string,
    purpose: GalleryPurpose = 'product'
  ): Promise<GalleryImage> => {
    ensureConfig();
    GalleryService.validateUpload(file, purpose);

    const format = detectImageFormat(file.buffer);
    const animated = format === 'gif';
    const caption = (title || file.originalname).replace(/\.[a-z0-9]+$/i, '').trim().slice(0, 80) || 'Imagen';
    const base = cleanName(title || file.originalname);

    let result: UploadApiResponse;
    try {
      result = await runUpload(file, base, caption);
    } catch (error) {
      if (!isDuplicateError(error)) {
        throw cloudinaryFailure(error, 'upload');
      }
      try {
        result = await runUpload(file, `${base}_${Date.now().toString(36)}`, caption);
      } catch (retryError) {
        throw cloudinaryFailure(retryError, 'upload');
      }
    }

    const dimensions = checkDimensions(result.width, result.height);
    if (!dimensions.ok) {
      // No se deja guardada una imagen que no cumple: se borra y se informa.
      await cloudinary.uploader.destroy(result.public_id).catch(() => undefined);
      throw new AppError(dimensions.message, 400);
    }

    return {
      id: result.public_id,
      name: caption,
      url: deliveryUrl(result.public_id, purpose, animated),
      createdAt: result.created_at,
      bytes: result.bytes,
      format: animated ? 'gif' : GALLERY_DELIVERY_FORMAT,
      width: result.width,
      height: result.height,
    };
  },

  /** Página de a favor del cursor: el navegador solo recibe lo que va a mostrar. */
  getGalleryImages: async (
    options: { limit?: number; cursor?: string; purpose?: GalleryPurpose } = {}
  ): Promise<GalleryPage> => {
    ensureConfig();

    const limit = Math.min(Math.max(options.limit || GALLERY_PAGE_SIZE, 1), GALLERY_MAX_PAGE_SIZE);
    const purpose = options.purpose || 'product';

    let result: { resources?: CloudinaryResource[]; next_cursor?: string };
    try {
      result = await cloudinary.api.resources({
        type: 'upload', prefix: GALLERY_FOLDER + '/', max_results: limit,
        next_cursor: options.cursor, direction: 'desc', context: true,
      }) as { resources?: CloudinaryResource[]; next_cursor?: string };
    } catch (error) {
      throw cloudinaryFailure(error, 'list');
    }

    return {
      images: (result.resources || []).map((resource) => toGalleryImage(resource, purpose)),
      nextCursor: result.next_cursor || null,
    };
  },

  renameImage: async (imageId: string, newName: string): Promise<GalleryImage> => {
    ensureConfig();
    const id = scopedId(imageId);
    let resource: CloudinaryResource;
    try {
      resource = await cloudinary.api.update(id, { context: { caption: newName } }) as CloudinaryResource;
    } catch (error) {
      throw cloudinaryFailure(error, 'rename');
    }
    return toGalleryImage(resource);
  },

  deleteImage: async (imageId: string): Promise<void> => {
    ensureConfig();

    const safeId = scopedId(imageId);
    const references = new RegExp('/' + safeId + '(?:\\.|[?#]|$)');
    const [product, banner, config] = await Promise.all([
      ProductModel.exists({ image: references }), BannerModel.exists({ image: references }), ConfigModel.exists({ banner: references }),
    ]);
    if (product || banner || config) throw new AppError('La imagen está en uso. Quitala del producto o banner antes de borrarla.', 409);
    let result: { result: string };
    try {
      result = await cloudinary.uploader.destroy(safeId, { invalidate: true });
    } catch (error) {
      throw cloudinaryFailure(error, 'delete');
    }

    if (result.result !== 'ok' && result.result !== 'not found') {
      throw new AppError('No se pudo eliminar la imagen', 500);
    }
  },
};

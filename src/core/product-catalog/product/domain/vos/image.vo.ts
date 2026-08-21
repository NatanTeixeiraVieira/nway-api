import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import { InvalidProductImageError } from '@/core/product-catalog/product/domain/errors/invalid-product-image-error';
import { ValueObject } from '@/shared/domain/vos/value-object';
import path from 'path';

type ProductImageProps = {
  path: string;
  position: number;
};

type ProductImageFileInput = {
  extension: string;
  buffer: Buffer;
};

// SVG is deliberately absent: it is an active document, not just an
// image. Uploads land in a public Supabase bucket and are served from
// that origin, so an <svg> carrying a <script> would be stored XSS there
// - and the app's own CSP cannot help, because the file is served from a
// different origin entirely.
export const ALLOWED_EXTENSIONS = ['PNG', 'JPG', 'JPEG'];

export const PRODUCT_IMAGE_MAX_SIZE = 5 * 1024 * 1024;

export const PRODUCT_MAX_IMAGES = 8;

export class ProductImage extends ValueObject {
  readonly path: string;
  readonly position: number;

  constructor(props: ProductImageProps) {
    super();
    Object.assign(this, props);
    this.validate();
  }

  private validate() {
    if (this.position <= 0) {
      this.notification.addError(
        ProductErrorCode.INVALID_POSITION,
        'productImage',
      );
    }

    if (!this.path) {
      this.notification.addError(
        ProductErrorCode.INVALID_IMAGE_PATH,
        'productImage',
      );
      return;
    }

    const extensions = ALLOWED_EXTENSIONS.join('|');

    const regex = new RegExp(
      `^(\\/?[\\w.-]+(?:\\/[\\w.-]+)*)\\.(${extensions})$`,
      'i',
    );

    if (!regex.test(this.path)) {
      this.notification.addError(
        ProductErrorCode.INVALID_IMAGE_PATH,
        'productImage',
      );
    }

    const baseDir = path.resolve('/uploads/products');
    const resolved = path.resolve(this.path);

    if (!resolved.startsWith(baseDir + path.sep)) {
      this.notification.addError(
        ProductErrorCode.INVALID_IMAGE_PATH,
        'productImage',
      );
    }
  }

  static validateFile(file: ProductImageFileInput) {
    const extension = file.extension.replace('.', '').toUpperCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      throw new InvalidProductImageError(ProductErrorCode.INVALID_IMAGE_TYPE);
    }

    if (file.buffer.length > PRODUCT_IMAGE_MAX_SIZE) {
      throw new InvalidProductImageError(ProductErrorCode.INVALID_IMAGE_SIZE);
    }
  }
}

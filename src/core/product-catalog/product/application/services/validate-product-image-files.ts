import { InvalidProductImageError } from '@/core/product-catalog/product/domain/errors/invalid-product-image-error';
import { ProductImage } from '@/core/product-catalog/product/domain/vos/image.vo';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { FileInput } from '@/shared/application/inputs/file';

export function validateProductImageFiles(images: FileInput[] | null): void {
  if (!images) return;

  try {
    images.forEach((file) => ProductImage.validateFile(file));
  } catch (error) {
    if (error instanceof InvalidProductImageError) {
      throw new BadRequestError(error.message);
    }
    throw error;
  }
}

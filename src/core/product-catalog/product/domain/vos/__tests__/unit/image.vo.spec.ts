import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import { InvalidProductImageError } from '@/core/product-catalog/product/domain/errors/invalid-product-image-error';
import {
  PRODUCT_IMAGE_MAX_SIZE,
  ProductImage,
} from '@/core/product-catalog/product/domain/vos/image.vo';

describe('ProductImage unit tests', () => {
  describe('constructor validation', () => {
    it('should create a valid ProductImage', () => {
      const image = new ProductImage({
        path: '/uploads/products/image.png',
        position: 1,
      });

      expect(image.path).toBe('/uploads/products/image.png');
      expect(image.position).toBe(1);
      expect(image.notification.hasErrors()).toBe(false);
    });

    it('should add error for invalid position', () => {
      const image = new ProductImage({
        path: '/uploads/products/image.png',
        position: 0,
      });

      expect(image.notification.hasErrors()).toBe(true);
      expect(image.notification.errors.get('productImage')).toContain(
        ProductErrorCode.INVALID_POSITION,
      );
    });

    it('should add error for empty path', () => {
      const image = new ProductImage({
        path: '',
        position: 1,
      });

      expect(image.notification.hasErrors()).toBe(true);
      expect(image.notification.errors.get('productImage')).toContain(
        ProductErrorCode.INVALID_IMAGE_PATH,
      );
    });

    it('should add error for invalid extension', () => {
      const image = new ProductImage({
        path: '/uploads/products/image.gif',
        position: 1,
      });

      expect(image.notification.hasErrors()).toBe(true);
      expect(image.notification.errors.get('productImage')).toContain(
        ProductErrorCode.INVALID_IMAGE_PATH,
      );
    });

    it('should add error for path outside base directory', () => {
      const image = new ProductImage({
        path: '/other/path/image.png',
        position: 1,
      });

      expect(image.notification.hasErrors()).toBe(true);
      expect(image.notification.errors.get('productImage')).toContain(
        ProductErrorCode.INVALID_IMAGE_PATH,
      );
    });
  });

  describe('validateFile', () => {
    it('should not throw for valid file', () => {
      const file = {
        type: 'image/png',
        size: 1024 * 1024, // 1MB
      } as File;

      expect(() => ProductImage.validateFile(file)).not.toThrow();
    });

    it('should throw for invalid file type', () => {
      const file = {
        type: 'image/gif',
        size: 1024 * 1024,
      } as File;

      expect(() => ProductImage.validateFile(file)).toThrow(
        InvalidProductImageError,
      );
      expect(() => ProductImage.validateFile(file)).toThrow(
        ProductErrorCode.INVALID_IMAGE_TYPE,
      );
    });

    it('should throw for file too large', () => {
      const file = {
        type: 'image/png',
        size: PRODUCT_IMAGE_MAX_SIZE + 1, // 10MB
      } as File;

      expect(() => ProductImage.validateFile(file)).toThrow(
        InvalidProductImageError,
      );
      expect(() => ProductImage.validateFile(file)).toThrow(
        ProductErrorCode.INVALID_IMAGE_SIZE,
      );
    });
  });
});

import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import { ProductValidatorFactory } from '@/core/product-catalog/product/domain/validators/product.validator';
import { ProductImage } from '@/core/product-catalog/product/domain/vos/image.vo';
import { Notification } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

describe('ProductValidator unit tests', () => {
  let validator: ReturnType<typeof ProductValidatorFactory.create>;

  beforeEach(() => {
    validator = ProductValidatorFactory.create();
  });

  describe('validate', () => {
    it('should validate a valid product', () => {
      const product = Product.create({
        establishmentId: new Id(),
        name: 'Valid Product',
        price: 10.99,
        description: 'Description',
        active: true,
        canBeReviewed: true,
        images: [],
        promotion: null,
        createdBy: new Id(),
      });

      const notification = new Notification();
      const result = validator.validate(notification, product);

      expect(result).toBeTruthy();
      expect(notification.hasErrors()).toBeFalsy();
    });

    it('should invalidate product with negative price', () => {
      const product = Product.create({
        establishmentId: new Id(),
        name: 'Invalid Product',
        price: -10,
        description: 'Description',
        active: true,
        canBeReviewed: true,
        images: [],
        promotion: null,
        createdBy: new Id(),
      });

      const notification = new Notification();
      const result = validator.validate(notification, product);

      expect(result).toBe(false);
      expect(notification.hasErrors()).toBe(true);
      expect(notification.errors.get('price')).toContain(
        'price must be a positive number',
      );
    });

    it('should invalidate product with too many images', () => {
      const images = Array.from(
        { length: 9 },
        (_, i) => new ProductImage({ path: `/path/${i}.png`, position: i + 1 }),
      );

      const product = new Product({
        establishmentId: new Id(),
        name: 'Product with many images',
        price: 10,
        description: null,
        active: true,
        canBeReviewed: false,
        images,
        promotion: null,
      });

      const notification = new Notification();
      const result = validator.validate(notification, product);

      expect(result).toBeFalsy();
      expect(notification.hasErrors()).toBeTruthy();
      expect(notification.errors.get('images')).toContain(
        ProductErrorCode.IMAGES_QUANTITY_EXCEEDED,
      );
    });
  });
});

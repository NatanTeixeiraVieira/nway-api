import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductImage } from '@/core/product-catalog/product/domain/vos/image.vo';
import { Id } from '@/shared/domain/vos/id.vo';

describe('Product unit tests', () => {
  describe('create', () => {
    it('should create a valid product', () => {
      const establishmentId = new Id();
      const createdBy = new Id();
      const product = Product.create({
        establishmentId,
        name: 'Test Product',
        price: 29.99,
        description: 'A test product',
        active: true,
        canBeReviewed: true,
        images: [],
        promotion: null,
        createdBy,
      });

      expect(product.establishmentId).toEqual(establishmentId);
      expect(product.name).toBe('Test Product');
      expect(product.price).toBe(29.99);
      expect(product.description).toBe('A test product');
      expect(product.active).toBe(true);
      expect(product.canBeReviewed).toBe(true);
      expect(product.images).toEqual([]);
      expect(product.promotion).toBeNull();
      expect(product.audit).toBeDefined();
      expect(product.audit!.createdBy).toEqual(createdBy);
      expect(product.audit!.updatedBy).toEqual(createdBy);
      expect(product.audit!.createdAt).toBeInstanceOf(Date);
      expect(product.audit!.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a product with promotion', () => {
      const establishmentId = new Id();
      const createdBy = new Id();
      const startAt = new Date();
      const endAt = new Date(startAt.getTime() + 86400000); // 1 day later

      const product = Product.create({
        establishmentId,
        name: 'Promotional Product',
        price: 19.99,
        description: null,
        active: true,
        canBeReviewed: false,
        images: [new ProductImage({ path: '/image.png', position: 1 })],
        promotion: {
          type: 'percent',
          value: 20,
          showOriginal: true,
          startAt,
          endAt,
          active: true,
        },
        createdBy,
      });

      expect(product.name).toBe('Promotional Product');
      expect(product.price).toBe(19.99);
      expect(product.promotion).toBeDefined();
      expect(product.promotion?.type).toBe('percent');
      expect(product.promotion?.value).toBe(20);
      expect(product.images.length).toBe(1);
    });
  });

  describe('update', () => {
    it('should update product fields correctly', () => {
      const establishmentId = new Id();
      const createdBy = new Id();
      const updatedBy = new Id();

      const product = Product.create({
        establishmentId,
        name: 'Original Product',
        price: 10.0,
        description: 'Original description',
        active: true,
        canBeReviewed: true,
        images: [],
        promotion: null,
        createdBy,
      });

      product.update({
        name: 'Updated Product',
        price: 49.99,
        description: 'Updated description',
        active: false,
        canBeReviewed: false,
        images: [{ path: '/new-image.png' }],
        promotion: null,
        updatedBy,
      });

      expect(product.name).toBe('Updated Product');
      expect(product.price).toBe(49.99);
      expect(product.description).toBe('Updated description');
      expect(product.active).toBe(false);
      expect(product.canBeReviewed).toBe(false);
      expect(product.images).toHaveLength(1);
      expect(product.images[0].path).toBe('/new-image.png');
      expect(product.images[0].position).toBe(1);
      expect(product.audit!.updatedBy).toEqual(updatedBy);
      expect(product.audit!.createdBy).toEqual(createdBy);
    });

    it('should add and remove promotion on update', () => {
      const establishmentId = new Id();
      const createdBy = new Id();
      const startAt = new Date();
      const endAt = new Date(startAt.getTime() + 86400000);

      const product = Product.create({
        establishmentId,
        name: 'Product',
        price: 19.99,
        description: null,
        active: true,
        canBeReviewed: false,
        images: [],
        promotion: null,
        createdBy,
      });

      product.update({
        name: 'Product',
        price: 19.99,
        description: null,
        active: true,
        canBeReviewed: false,
        images: null,
        promotion: {
          type: 'percent',
          value: 15,
          showOriginal: true,
          startAt,
          endAt,
          active: true,
        },
        updatedBy: new Id(),
      });

      expect(product.promotion?.type).toBe('percent');
      expect(product.promotion?.value).toBe(15);

      product.update({
        name: 'Product',
        price: 19.99,
        description: null,
        active: true,
        canBeReviewed: false,
        images: null,
        promotion: null,
        updatedBy: new Id(),
      });

      expect(product.promotion).toBeNull();
    });
  });

  describe('copyErrors', () => {
    it('should copy errors from promotion to product notification', () => {
      const establishmentId = new Id();
      const createdBy = new Id();
      const startAt = new Date();
      const endAt = new Date(startAt.getTime() - 86400000); // endAt before startAt

      const product = Product.create({
        establishmentId,
        name: 'Invalid Promotion Product',
        price: 19.99,
        description: null,
        active: true,
        canBeReviewed: false,
        images: [],
        promotion: {
          type: 'percent',
          value: 0, // invalid value
          showOriginal: true,
          startAt,
          endAt,
          active: true,
        },
        createdBy,
      });

      expect(product.hasErrors()).toBe(true);
      const errors = product.notification.toJSON();
      expect(errors).toContain('INVALID_PROMOTION_VALUE');
      expect(errors).toContain('INVALID_PROMOTION_DATE_RANGE');
    });

    it('should copy errors from invalid promotion to product notification on update', () => {
      const establishmentId = new Id();
      const createdBy = new Id();
      const startAt = new Date();
      const endAt = new Date(startAt.getTime() - 86400000); // endAt before startAt

      const product = Product.create({
        establishmentId,
        name: 'Product',
        price: 19.99,
        description: null,
        active: true,
        canBeReviewed: false,
        images: [],
        promotion: null,
        createdBy,
      });

      product.update({
        name: 'Product',
        price: 19.99,
        description: null,
        active: true,
        canBeReviewed: false,
        images: null,
        promotion: {
          type: 'percent',
          value: 0, // invalid value
          showOriginal: true,
          startAt,
          endAt,
          active: true,
        },
        updatedBy: new Id(),
      });

      expect(product.hasErrors()).toBe(true);
      const errors = product.notification.toJSON();
      expect(errors).toContain('INVALID_PROMOTION_VALUE');
      expect(errors).toContain('INVALID_PROMOTION_DATE_RANGE');
    });
  });
});

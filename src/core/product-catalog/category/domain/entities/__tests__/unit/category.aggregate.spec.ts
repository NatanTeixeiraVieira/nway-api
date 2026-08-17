import { CategoryProducts } from '@/core/product-catalog/category/domain/entities/category-products.entity';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import { Id } from '@/shared/domain/vos/id.vo';

describe('Category aggregate unit tests', () => {
  describe('vinculateProductInCategory', () => {
    it('should add a new product to the category', () => {
      const category = CategoryDataBuilder({ products: [] });
      const productId = Id.ensure();

      category.vinculateProductInCategory({ productId, position: 1 });

      expect(category.products).toHaveLength(1);
      expect(category.products[0].productId.equals(productId)).toBe(true);
    });

    it('should replace the existing entry instead of duplicating it when the product is already vinculated', () => {
      const productId = Id.ensure();
      const existingEntry = new CategoryProducts({ productId, position: 1 });
      const category = CategoryDataBuilder({ products: [existingEntry] });

      category.vinculateProductInCategory({ productId, position: 2 });

      expect(category.products).toHaveLength(1);
      expect(category.products[0].productId.equals(productId)).toBe(true);
      expect(category.products[0].position).toBe(2);
    });
  });

  describe('reorderProducts', () => {
    it('should update the position of every product present in the reorder request', () => {
      const productAId = Id.ensure();
      const productBId = Id.ensure();
      const productA = new CategoryProducts({
        productId: productAId,
        position: 1,
      });
      const productB = new CategoryProducts({
        productId: productBId,
        position: 2,
      });
      const category = CategoryDataBuilder({
        products: [productA, productB],
      });

      category.reorderProducts({
        items: [
          { productId: productAId, position: 9 },
          { productId: productBId, position: 4 },
        ],
        updatedBy: Id.ensure(),
      });

      expect(productA.position).toBe(9);
      expect(productB.position).toBe(4);
    });

    it('should leave the position of a product untouched when it is absent from the reorder request', () => {
      const productAId = Id.ensure();
      const productA = new CategoryProducts({
        productId: productAId,
        position: 1,
      });
      const category = CategoryDataBuilder({ products: [productA] });

      category.reorderProducts({
        items: [{ productId: Id.ensure(), position: 9 }],
        updatedBy: Id.ensure(),
      });

      expect(productA.position).toBe(1);
    });
  });
});

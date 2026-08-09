import { CategoryService } from '@/core/product-catalog/category/domain/services/category.service';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CategoryService unit tests', () => {
  describe('reorder', () => {
    it('should apply each requested position when they are all unique', () => {
      const categoryA = CategoryDataBuilder({ position: 1 });
      const categoryB = CategoryDataBuilder({ position: 2 });
      const updatedBy = Id.ensure();

      const result = CategoryService.reorder({
        items: [
          { category: categoryA, position: 5 },
          { category: categoryB, position: 1 },
        ],
        updatedBy,
      });

      expect(result.map((c) => c.position)).toEqual([5, 1]);
      expect(categoryA.audit?.updatedBy).toEqual(updatedBy);
    });

    it('should reject the whole batch when two categories are assigned the same position', () => {
      const categoryA = CategoryDataBuilder({ position: 1 });
      const categoryB = CategoryDataBuilder({ position: 2 });

      expect(() =>
        CategoryService.reorder({
          items: [
            { category: categoryA, position: 3 },
            { category: categoryB, position: 3 },
          ],
          updatedBy: Id.ensure(),
        }),
      ).toThrow(EntityValidationError);

      expect(categoryA.position).toBe(1);
      expect(categoryB.position).toBe(2);
    });
  });
});

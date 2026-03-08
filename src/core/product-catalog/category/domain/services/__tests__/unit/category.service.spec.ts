import {
  CategoryService,
  ReorderCategoriesListCommand,
} from '@/core/product-catalog/category/domain/services/category.service';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CategoryService unit tests', () => {
  describe('reorder', () => {
    it('should reorder categories without errors', () => {
      const cat1 = CategoryDataBuilder({ position: 1 });
      const cat2 = CategoryDataBuilder({ position: 2 });

      const spy1 = jest.spyOn(cat1, 'reorder');
      const spy2 = jest.spyOn(cat2, 'reorder');

      const updatedBy = new Id();

      const command: ReorderCategoriesListCommand = {
        items: [
          { category: cat1, position: 3 },
          { category: cat2, position: 1 },
        ],
        updatedBy,
      };

      const result = CategoryService.reorder(command);

      expect(result).toEqual([cat1, cat2]);

      expect(spy1).toHaveBeenCalledWith({ position: 3, updatedBy });
      expect(spy2).toHaveBeenCalledWith({ position: 1, updatedBy });

      expect(cat1.position).toBe(3);
      expect(cat2.position).toBe(1);
    });

    it('should throw EntityValidationError when duplicate positions are provided', () => {
      const cat1 = CategoryDataBuilder();
      const cat2 = CategoryDataBuilder();

      const updatedBy = new Id();

      const command: ReorderCategoriesListCommand = {
        items: [
          { category: cat1, position: 5 },
          { category: cat2, position: 5 },
        ],
        updatedBy,
      };

      expect(() => CategoryService.reorder(command)).toThrow(
        EntityValidationError,
      );

      try {
        CategoryService.reorder(command);
      } catch (err) {
        const error = err as EntityValidationError;
        expect(error.error).toHaveLength(1);
        expect(error.error[0]).toEqual({
          positions: ['Position 5 is duplicated'],
        });
      }
    });
  });
});

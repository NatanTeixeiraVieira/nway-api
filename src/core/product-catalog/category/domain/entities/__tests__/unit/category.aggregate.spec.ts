import { CategoryProducts } from '@/core/product-catalog/category/domain/entities/category-products.entity';
import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import { CategoryValidatorFactory } from '@/core/product-catalog/category/domain/validators/category.validator';
import { Id } from '@/shared/domain/vos/id.vo';

describe('Category unit tests', () => {
  let mockValidatorFactoryCreate: jest.SpyInstance;
  let mockValidator: {
    validate: jest.Mock;
  };
  let mockValidate: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    mockValidate = jest.fn().mockReturnValue(true);
    mockValidator = {
      validate: mockValidate,
    };

    mockValidatorFactoryCreate = jest
      .spyOn(CategoryValidatorFactory, 'create')
      .mockReturnValue(mockValidator as any);
  });

  describe('createCategory', () => {
    it('should create a category with the provided command', () => {
      const establishmentId = new Id();
      const createdBy = new Id();
      const command = {
        establishmentId,
        lastPosition: 2,
        name: 'Beverages',
        createdBy,
      };

      const category = Category.create(command);

      expect(category).toBeInstanceOf(Category);
      expect(category.establishmentId).toBe(establishmentId);
      expect(category.name).toBe('Beverages');
      expect(category.position).toBe(3);
      expect(category.audit?.createdBy).toBe(createdBy);
      expect(category.audit?.updatedBy).toBe(createdBy);
      expect(category.audit?.deletedBy).toBeNull();
      expect(category.audit?.createdAt).toBeInstanceOf(Date);
      expect(category.audit?.updatedAt).toBeInstanceOf(Date);
      expect(category.audit?.deletedAt).toBeNull();

      expect(mockValidatorFactoryCreate).toHaveBeenCalledTimes(1);
      expect(mockValidate).toHaveBeenCalledWith(
        category.notification,
        category,
        undefined,
      );
      expect(mockValidate).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateCategory', () => {
    it('should update the category with the provided command', () => {
      const category = CategoryDataBuilder();

      const updatedBy = new Id();

      category.update({ name: 'New Name', updatedBy });

      expect(category.name).toBe('New Name');
      expect(category.audit?.updatedBy).toBe(updatedBy);
      expect(category.audit?.updatedAt).toBeInstanceOf(Date);

      expect(mockValidatorFactoryCreate).toHaveBeenCalled();
      expect(mockValidate).toHaveBeenCalledWith(
        category.notification,
        category,
        undefined,
      );
      expect(mockValidate).toHaveBeenCalledTimes(2);
    });
  });

  describe('deleteCategory', () => {
    it('should delete the category with the provided command', () => {
      const category = CategoryDataBuilder();

      const deletedBy = new Id();

      category.delete({ deletedBy });

      expect(category.audit?.deletedBy).toBe(deletedBy);
      expect(category.audit?.deletedAt).toBeInstanceOf(Date);

      expect(mockValidatorFactoryCreate).toHaveBeenCalledTimes(2);
      expect(mockValidate).toHaveBeenCalledWith(
        category.notification,
        category,
        undefined,
      );
      expect(mockValidate).toHaveBeenCalled();
    });
  });

  describe('reorderCategory', () => {
    it('should reorder the category with the provided command', () => {
      const category = CategoryDataBuilder();

      const updatedBy = new Id();

      category.reorder({ updatedBy, position: 2 });

      expect(category.position).toBe(2);

      expect(category.audit?.updatedBy).toBe(updatedBy);
      expect(category.audit?.updatedAt).toBeInstanceOf(Date);

      expect(mockValidatorFactoryCreate).toHaveBeenCalledTimes(2);
      expect(mockValidate).toHaveBeenCalledWith(
        category.notification,
        category,
        undefined,
      );
      expect(mockValidate).toHaveBeenCalled();
    });
  });

  describe('vinculateProductInCategory', () => {
    it('should vinculate product in category', () => {
      const category = CategoryDataBuilder({ products: [] });
      const productId = Id.ensure();

      category.vinculateProductInCategory({ position: 1, productId });

      expect(category.products).toHaveLength(1);
      expect(category.products[0]).toBeInstanceOf(CategoryProducts);
      expect(category.products[0].position).toBe(1);
      expect(category.products[0].productId).toStrictEqual(productId);
    });
  });
});

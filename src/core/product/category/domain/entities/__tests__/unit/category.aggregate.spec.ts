import { Category } from '@/core/product/category/domain/entities/category.aggregate';
import { CategoryValidatorFactory } from '@/core/product/category/domain/validators/category.validator';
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

  afterEach(() => {
    jest.restoreAllMocks();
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

      const category = Category.createCategory(command);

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
    });
  });
});

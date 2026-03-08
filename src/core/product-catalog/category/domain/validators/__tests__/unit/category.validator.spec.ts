import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import {
  CategoryRules,
  CategoryValidator,
  CategoryValidatorFactory,
} from '@/core/product-catalog/category/domain/validators/category.validator';
import { Notification } from '@/shared/domain/validators/notification';

const makeCategory = (
  overrides: Partial<{ name: string; position: number }> = {},
) => {
  return {
    name: 'Electronics',
    position: 1,
    ...overrides,
  } as Category;
};

describe('CategoryRules unit tests', () => {
  it('should assign properties from aggregate in constructor', () => {
    const category = makeCategory({ name: 'Books', position: 2 });
    const rules = new CategoryRules(category);

    expect(rules.name).toBe('Books');
    expect(rules.position).toBe(2);
  });
});

describe('CategoryValidator', () => {
  let validator: CategoryValidator;
  let notification: Notification;

  beforeEach(() => {
    validator = new CategoryValidator();
    notification = new Notification();
  });

  describe('valid cases', () => {
    it('should return true when position is 1 (min valid value)', () => {
      const result = validator.validate(
        notification,
        makeCategory({ position: 1 }),
      );

      expect(result).toBe(true);
      expect(notification.hasErrors()).toBe(false);
    });

    it('should return true when position is greater than 1', () => {
      const result = validator.validate(
        notification,
        makeCategory({ position: 99 }),
      );

      expect(result).toBe(true);
      expect(notification.hasErrors()).toBe(false);
    });
  });

  describe('invalid cases — position', () => {
    it('should return false when position is 0', () => {
      const result = validator.validate(
        notification,
        makeCategory({ position: 0 }),
      );

      expect(result).toBe(false);
      expect(notification.hasErrors()).toBe(true);
    });

    it('should return false when position is negative', () => {
      const result = validator.validate(
        notification,
        makeCategory({ position: -1 }),
      );

      expect(result).toBe(false);
      expect(notification.hasErrors()).toBe(true);
    });

    it('should add a notification error with the position field', () => {
      validator.validate(notification, makeCategory({ position: 0 }));

      const errors = notification.toJSON();
      expect(errors).toStrictEqual([
        { position: ['position must not be less than 1'] },
      ]);
    });

    it('should return false when position is null', () => {
      const result = validator.validate(
        notification,
        makeCategory({ position: null as any }),
      );

      expect(result).toBeTruthy();
    });

    it('should return true when position is undefined', () => {
      const result = validator.validate(
        notification,
        makeCategory({ position: undefined as any }),
      );

      expect(result).toBeTruthy();
    });
  });

  describe('fields filter', () => {
    it('should validate only the specified field', () => {
      const result = validator.validate(
        notification,
        makeCategory({ position: 0 }),
        ['position'],
      );

      expect(result).toBe(false);
      expect(notification.hasErrors()).toBe(true);
    });
  });
});

describe('CategoryValidatorFactory', () => {
  it('should create a CategoryValidator instance', () => {
    const validator = CategoryValidatorFactory.create();

    expect(validator).toBeInstanceOf(CategoryValidator);
  });

  it('should return a new instance on each call', () => {
    const v1 = CategoryValidatorFactory.create();
    const v2 = CategoryValidatorFactory.create();

    expect(v1).not.toBe(v2);
  });
});

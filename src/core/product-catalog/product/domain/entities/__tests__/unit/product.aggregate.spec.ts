import {
  CustomFieldCommand,
  Product,
} from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { Id } from '@/shared/domain/vos/id.vo';

describe('Product aggregate unit tests', () => {
  const basePromotion = () => ({
    type: 'value' as PromotionType,
    value: 5,
    showOriginal: true,
    startAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    endAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    active: true,
  });

  const createProduct = (overrides: {
    price: number;
    promotion?: ReturnType<typeof basePromotion>;
    customFields?: CustomFieldCommand[];
  }) =>
    Product.create({
      establishmentId: new Id(),
      name: 'Product',
      price: overrides.price,
      description: null,
      active: true,
      canBeReviewed: true,
      images: null,
      promotion: overrides.promotion ?? null,
      customFields: overrides.customFields ?? [],
      createdBy: Id.ensure(),
    });

  const radioField = (
    optionsCount: number,
    overrides?: Partial<CustomFieldCommand>,
  ): CustomFieldCommand => ({
    label: 'Tamanho',
    fieldType: 'radio',
    required: true,
    displayOrder: 0,
    options: Array.from({ length: optionsCount }, (_, index) => ({
      label: `Option ${index}`,
      displayOrder: index,
    })),
    ...overrides,
  });

  it('should accept a fixed-value promotion whose value is below the product price', () => {
    const product = createProduct({
      price: 100,
      promotion: { ...basePromotion(), type: 'value', value: 50 },
    });

    expect(product.notification.hasErrors()).toBe(false);
  });

  it('should reject a fixed-value promotion whose value exceeds the product price', () => {
    const product = createProduct({
      price: 100,
      promotion: { ...basePromotion(), type: 'value', value: 150 },
    });

    expect(product.notification.hasErrors()).toBe(true);
    expect(product.notification.toJSON()).toContainEqual({
      promotion: [ProductErrorCode.INVALID_PROMOTION_VALUE],
    });
  });

  it('should accept a fixed-value promotion whose value equals the product price', () => {
    const product = createProduct({
      price: 100,
      promotion: { ...basePromotion(), type: 'value', value: 100 },
    });

    expect(product.notification.hasErrors()).toBe(false);
  });

  it('should not apply the price ceiling to a percent-type promotion', () => {
    const product = createProduct({
      price: 100,
      promotion: { ...basePromotion(), type: 'percent', value: 50 },
    });

    expect(product.notification.hasErrors()).toBe(false);
  });

  it('should accept a radio custom field with exactly 2 options', () => {
    const product = createProduct({
      price: 100,
      customFields: [radioField(2)],
    });

    expect(product.notification.hasErrors()).toBe(false);
  });

  it('should accept a radio custom field with exactly 5 options', () => {
    const product = createProduct({
      price: 100,
      customFields: [radioField(5)],
    });

    expect(product.notification.hasErrors()).toBe(false);
  });

  it('should reject a radio custom field with 1 option', () => {
    const product = createProduct({
      price: 100,
      customFields: [radioField(1)],
    });

    expect(product.notification.hasErrors()).toBe(true);
    expect(product.notification.toJSON()).toContainEqual({
      customFields: [ProductErrorCode.CUSTOM_FIELD_OPTIONS_QUANTITY_INVALID],
    });
  });

  it('should reject a radio custom field with 6 options', () => {
    const product = createProduct({
      price: 100,
      customFields: [radioField(6)],
    });

    expect(product.notification.hasErrors()).toBe(true);
    expect(product.notification.toJSON()).toContainEqual({
      customFields: [ProductErrorCode.CUSTOM_FIELD_OPTIONS_QUANTITY_INVALID],
    });
  });

  it('should accept a text custom field with zero options', () => {
    const product = createProduct({
      price: 100,
      customFields: [radioField(0, { fieldType: 'text', options: [] })],
    });

    expect(product.notification.hasErrors()).toBe(false);
  });

  it('should accept an ongoing promotion whose startAt is already in the past', () => {
    const product = createProduct({
      price: 100,
      promotion: {
        ...basePromotion(),
        startAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        endAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      },
    });

    expect(product.notification.hasErrors()).toBe(false);
  });

  it('should reject creating a product with a promotion whose endAt is already in the past', () => {
    const product = createProduct({
      price: 100,
      promotion: {
        ...basePromotion(),
        startAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        endAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
    });

    expect(product.notification.hasErrors()).toBe(true);
    expect(product.notification.toJSON()).toContainEqual({
      promotion: [ProductErrorCode.PROMOTION_END_DATE_IN_PAST],
    });
  });

  it('should reject updating a product with a promotion whose endAt is already in the past', () => {
    const product = createProduct({ price: 100 });

    product.update({
      name: product.name,
      price: product.price,
      description: product.description,
      active: product.active,
      canBeReviewed: product.canBeReviewed,
      images: null,
      promotion: {
        ...basePromotion(),
        endAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      customFields: [],
      updatedBy: Id.ensure(),
    });

    expect(product.notification.hasErrors()).toBe(true);
    expect(product.notification.toJSON()).toContainEqual({
      promotion: [ProductErrorCode.PROMOTION_END_DATE_IN_PAST],
    });
  });
});

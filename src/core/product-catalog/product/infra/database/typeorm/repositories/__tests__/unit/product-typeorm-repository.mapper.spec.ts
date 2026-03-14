import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductDataBuilder } from '@/core/product-catalog/product/domain/testing/helpers/product-data-builder';
import { ProductImage } from '@/core/product-catalog/product/domain/vos/image.vo';
import { ProductTypeOrmRepositoryMapper } from '@/core/product-catalog/product/infra/database/typeorm/repositories/product-typeorm-repository.mapper';

import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { ProductSchemaDataBuilder } from '@/core/product-catalog/product/infra/testing/helpers/product-schema-data-builder';
import { Id } from '@/shared/domain/vos/id.vo';
import { faker } from '@faker-js/faker';

describe('ProductTypeOrmRepositoryMapper unit tests', () => {
  describe('toEntity', () => {
    it('should map a complete schema to a product entity', () => {
      const mockSchema = ProductSchemaDataBuilder();

      const result = ProductTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result).toBeInstanceOf(Product);
      expect(result.id.value).toBe(mockSchema.id);
      expect(result.name).toBe(mockSchema.name);
      expect(result.description).toBe(mockSchema.description);
      expect(result.price).toBe(mockSchema.price);
      expect(result.active).toBe(mockSchema.active);
      expect(result.canBeReviewed).toBe(mockSchema.canBeReviewed);
      expect(result.establishmentId.value).toBe(mockSchema.establishmentId);
      expect(result.audit?.createdAt).toBe(mockSchema.createdAt);
      expect(result.audit?.updatedAt).toBe(mockSchema.updatedAt);
      expect(result.audit?.createdBy?.value).toBe(mockSchema.createdBy?.id);
      expect(result.audit?.updatedBy?.value).toBe(mockSchema.updatedBy?.id);
      expect(result.promotion?.type).toBe(mockSchema.promotionType);
      expect(result.promotion?.value).toBe(mockSchema.promotionValue);
      expect(result.promotion?.showOriginal).toBe(
        mockSchema.promotionShowOriginal,
      );
      expect(result.promotion?.active).toBe(mockSchema.promotionActive);
      expect(result.promotion?.startAt).toBe(mockSchema.promotionStartAt);
      expect(result.promotion?.endAt).toBe(mockSchema.promotionEndAt);
      expect(result.images).toHaveLength(mockSchema.images.length);
      expect(result.images[0].path).toBe(mockSchema.images[0].imagePath);
      expect(result.images[0].position).toBe(mockSchema.images[0].position);
    });

    it('should map schema without promotion to entity with null promotion', () => {
      const mockSchema = ProductSchemaDataBuilder({
        promotionType: null,
        promotionValue: null,
        promotionStartAt: null,
        promotionEndAt: null,
      });

      const result = ProductTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.promotion).toBeNull();
    });
  });

  describe('toEntityList', () => {
    it('should map an array of schemas to an array of product entities', () => {
      const mockSchemas = [
        ProductSchemaDataBuilder(),
        ProductSchemaDataBuilder(),
      ];

      const result = ProductTypeOrmRepositoryMapper.toEntityList(mockSchemas);

      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Product);
      expect(result[1]).toBeInstanceOf(Product);
    });
  });

  describe('toSchema', () => {
    it('should map a complete product entity to schema', () => {
      const mockEntity = ProductDataBuilder({
        images: [new ProductImage({ path: faker.image.url(), position: 1 })],
      });
      const imagesIds = mockEntity.images.map(() => Id.ensure());

      const result = ProductTypeOrmRepositoryMapper.toSchema(
        mockEntity,
        imagesIds,
      );

      expect(result).toBeInstanceOf(ProductSchema);
      expect(result.id).toBe(mockEntity.id.value);
      expect(result.name).toBe(mockEntity.name);
      expect(result.description).toBe(mockEntity.description);
      expect(result.price).toBe(mockEntity.price);
      expect(result.active).toBe(mockEntity.active);
      expect(result.canBeReviewed).toBe(mockEntity.canBeReviewed);
      expect(result.establishmentId).toBe(mockEntity.establishmentId.value);
      expect(result.createdAt).toBe(mockEntity.audit?.createdAt);
      expect(result.updatedAt).toBe(mockEntity.audit?.updatedAt);
      expect(result.createdBy?.id).toBe(mockEntity.audit?.createdBy?.value);
      expect(result.updatedBy?.id).toBe(mockEntity.audit?.updatedBy?.value);
      expect(result.promotionType).toBe(mockEntity.promotion?.type ?? null);
      expect(result.promotionValue).toBe(mockEntity.promotion?.value ?? null);
      expect(result.promotionShowOriginal).toBe(
        mockEntity.promotion?.showOriginal ?? false,
      );
      expect(result.promotionActive).toBe(
        mockEntity.promotion?.active ?? false,
      );
      expect(result.promotionStartAt).toBe(
        mockEntity.promotion?.startAt ?? null,
      );
      expect(result.promotionEndAt).toBe(mockEntity.promotion?.endAt ?? null);
      expect(result.images).toHaveLength(mockEntity.images.length);
      expect(result.images[0].id).toBe(imagesIds[0].value);
      expect(result.images[0].imagePath).toBe(mockEntity.images[0].path);
      expect(result.images[0].position).toBe(mockEntity.images[0].position);
    });

    it('should map audit fields correctly', () => {
      const mockEntity = ProductDataBuilder();
      const imagesIds = mockEntity.images.map(() => Id.ensure());

      const result = ProductTypeOrmRepositoryMapper.toSchema(
        mockEntity,
        imagesIds,
      );

      expect(result.createdAt).toBe(mockEntity.audit?.createdAt);
      expect(result.updatedAt).toBe(mockEntity.audit?.updatedAt);
      expect(result.createdBy?.id).toBe(mockEntity.audit?.createdBy?.value);
      expect(result.updatedBy?.id).toBe(mockEntity.audit?.updatedBy?.value);
    });

    it('should maintain consistency in round-trip conversion', () => {
      const originalEntity = ProductDataBuilder();
      const imagesIds = originalEntity.images.map(() => Id.ensure());
      const schema = ProductTypeOrmRepositoryMapper.toSchema(
        originalEntity,
        imagesIds,
      );
      const roundTripEntity = ProductTypeOrmRepositoryMapper.toEntity(schema);

      expect(roundTripEntity.id.value).toBe(originalEntity.id.value);
      expect(roundTripEntity.name).toBe(originalEntity.name);
      expect(roundTripEntity.description).toBe(originalEntity.description);
      expect(roundTripEntity.price).toBe(originalEntity.price);
      expect(roundTripEntity.active).toBe(originalEntity.active);
      expect(roundTripEntity.canBeReviewed).toBe(originalEntity.canBeReviewed);
      expect(roundTripEntity.establishmentId.value).toBe(
        originalEntity.establishmentId.value,
      );
    });
  });
});

import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import { CategoryTypeOrmRepositoryMapper } from '@/core/product-catalog/category/infra/database/typeorm/repositories/category-typeorm-repository.mapper';
import { CategorySchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category.schema';
import { CategorySchemaDataBuilder } from '@/core/product-catalog/category/infra/testing/helpers/category-schema-data-builder';

describe('CategoryTypeOrmRepositoryMapper unit tests', () => {
  describe('toEntity', () => {
    it('should map a complete schema to a category entity', () => {
      const mockSchema = CategorySchemaDataBuilder();

      const result = CategoryTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result).toBeInstanceOf(Category);
      expect(result.id.value).toBe(mockSchema.id);
      expect(result.name).toBe(mockSchema.name);
      expect(result.position).toBe(mockSchema.position);
      expect(result.establishmentId.value).toBe(mockSchema.establishmentId);
      expect(result.audit?.createdAt).toBe(mockSchema.createdAt);
      expect(result.audit?.updatedAt).toBe(mockSchema.updatedAt);
      expect(result.audit?.deletedAt).toBe(mockSchema.deletedAt);
      expect(result.audit?.createdBy?.value).toBe(mockSchema.createdBy?.id);
      expect(result.audit?.updatedBy?.value).toBe(mockSchema.updatedBy?.id);
      expect(result.audit?.deletedBy).toBeNull();
    });
  });

  describe('toSchema', () => {
    it('should map a complete category entity to schema', () => {
      const mockEntity = CategoryDataBuilder();

      const result = CategoryTypeOrmRepositoryMapper.toSchema(mockEntity);

      expect(result).toBeInstanceOf(CategorySchema);
      expect(result.id).toBe(mockEntity.id.value);
      expect(result.name).toBe(mockEntity.name);
      expect(result.position).toBe(mockEntity.position);
      expect(mockEntity.establishmentId.value).toBe(result.establishmentId);
      expect(mockEntity.audit?.createdAt).toBe(result.createdAt);
      expect(mockEntity.audit?.updatedAt).toBe(result.updatedAt);
      expect(mockEntity.audit?.deletedAt).toBe(result.deletedAt);
      expect(mockEntity.audit?.createdBy?.value).toBe(result.createdBy?.id);
      expect(mockEntity.audit?.updatedBy?.value).toBe(result.updatedBy?.id);
      expect(mockEntity.audit?.deletedBy).toBeNull();
    });

    it('should map audit fields correctly', () => {
      const mockEntity = CategoryDataBuilder();

      const result = CategoryTypeOrmRepositoryMapper.toSchema(mockEntity);

      expect(result.createdAt).toBe(mockEntity.audit?.createdAt);
      expect(result.updatedAt).toBe(mockEntity.audit?.updatedAt);
      expect(result.deletedAt).toBe(mockEntity.audit?.deletedAt);
      expect(result.createdBy?.id).toBe(mockEntity.audit?.createdBy?.value);
      expect(result.updatedBy?.id).toBe(mockEntity.audit?.updatedBy?.value);
      expect(result.deletedBy?.id).toBe(mockEntity.audit?.deletedBy?.value);
    });

    it('should maintain consistency in round-trip conversion', () => {
      const originalEntity = CategoryDataBuilder();
      const schema = CategoryTypeOrmRepositoryMapper.toSchema(originalEntity);
      const roundTripEntity = CategoryTypeOrmRepositoryMapper.toEntity(schema);

      expect(roundTripEntity.id.value).toBe(originalEntity.id.value);
      expect(roundTripEntity.name).toBe(originalEntity.name);
      expect(roundTripEntity.position).toBe(originalEntity.position);
    });
  });
});

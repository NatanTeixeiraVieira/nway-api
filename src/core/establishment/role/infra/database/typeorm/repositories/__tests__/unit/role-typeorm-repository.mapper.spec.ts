import { Role } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleDataBuilder } from '@/core/establishment/role/domain/testing/helpers/role-data-builder';
import { RoleTypeOrmRepositoryMapper } from '@/core/establishment/role/infra/database/typeorm/repositories/role-typeorm-repository.mapper';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { RoleSchemaDataBuilder } from '@/core/establishment/role/infra/testing/helpers/role-schema-data-builder';

describe('RoleTypeOrmRepositoryMapper unit tests', () => {
  describe('toEntity', () => {
    it('should map a complete schema to a role entity', () => {
      const mockSchema = RoleSchemaDataBuilder();

      const result = RoleTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result).toBeInstanceOf(Role);
      expect(result.id.value).toBe(mockSchema.id);
      expect(result.name).toBe(mockSchema.name);
      expect(result.description).toBe(mockSchema.description);
      expect(result.establishmentId?.value).toBe(mockSchema.establishment?.id);
    });

    it('should map audit fields correctly', () => {
      const mockSchema = RoleSchemaDataBuilder();

      const result = RoleTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.audit?.createdAt).toBe(mockSchema.createdAt);
      expect(result.audit?.updatedAt).toBe(mockSchema.updatedAt);
      expect(result.audit?.deletedAt).toBe(mockSchema.deletedAt);
      expect(result.audit?.createdBy?.value).toBe(mockSchema.createdBy?.id);
      expect(result.audit?.updatedBy?.value).toBe(mockSchema.updatedBy?.id);
      expect(result.audit?.deletedBy).toBeNull();
    });

    it('should handle null establishment in role', () => {
      const mockSchema = RoleSchemaDataBuilder({ establishment: null });

      const result = RoleTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.establishmentId).toBeNull();
    });

    it('should handle null deletedBy in audit fields', () => {
      const mockSchema = RoleSchemaDataBuilder({ deletedBy: null });

      const result = RoleTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.audit?.deletedBy).toBeNull();
    });

    it('should handle null createdBy in audit fields', () => {
      const mockSchema = RoleSchemaDataBuilder({ createdBy: null });

      const result = RoleTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.audit?.createdBy).toBeNull();
    });

    it('should handle null updatedBy in audit fields', () => {
      const mockSchema = RoleSchemaDataBuilder({ updatedBy: null });

      const result = RoleTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.audit?.updatedBy).toBeNull();
    });
  });

  describe('toSchema', () => {
    it('should map a complete role entity to schema', () => {
      const mockEntity = RoleDataBuilder();

      const result = RoleTypeOrmRepositoryMapper.toSchema(mockEntity);

      expect(result).toBeInstanceOf(RoleSchema);
      expect(result.id).toBe(mockEntity.id.value);
      expect(result.name).toBe(mockEntity.name);
      expect(result.description).toBe(mockEntity.description);
      expect(result.establishment?.id).toBe(mockEntity.establishmentId?.value);
    });

    it('should map audit fields correctly', () => {
      const mockEntity = RoleDataBuilder();

      const result = RoleTypeOrmRepositoryMapper.toSchema(mockEntity);

      expect(result.createdAt).toBe(mockEntity.audit?.createdAt);
      expect(result.updatedAt).toBe(mockEntity.audit?.updatedAt);
      expect(result.deletedAt).toBe(mockEntity.audit?.deletedAt);
      expect(result.createdBy?.id).toBe(mockEntity.audit?.createdBy?.value);
      expect(result.updatedBy?.id).toBe(mockEntity.audit?.updatedBy?.value);
      expect(result.deletedBy?.id).toBe(mockEntity.audit?.deletedBy?.value);
    });

    it('should handle null establishment in role', () => {
      const mockEntity = RoleDataBuilder({ establishmentId: null });

      const result = RoleTypeOrmRepositoryMapper.toSchema(mockEntity);

      expect(result.establishment).toBeNull();
    });

    it('should handle null deletedBy in audit fields', () => {
      const mockEntity = RoleDataBuilder({
        audit: {
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          createdBy: new (require('@/shared/domain/vos/id.vo').Id)(),
          updatedBy: new (require('@/shared/domain/vos/id.vo').Id)(),
          deletedBy: null,
        },
      });

      const result = RoleTypeOrmRepositoryMapper.toSchema(mockEntity);

      expect(result.deletedBy).toBeNull();
    });

    it('should maintain consistency in round-trip conversion', () => {
      const originalEntity = RoleDataBuilder();
      const schema = RoleTypeOrmRepositoryMapper.toSchema(originalEntity);
      const roundTripEntity = RoleTypeOrmRepositoryMapper.toEntity(schema);

      expect(roundTripEntity.id.value).toBe(originalEntity.id.value);
      expect(roundTripEntity.name).toBe(originalEntity.name);
      expect(roundTripEntity.description).toBe(originalEntity.description);
      expect(roundTripEntity.establishmentId?.value).toBe(
        originalEntity.establishmentId?.value,
      );
    });
  });
});

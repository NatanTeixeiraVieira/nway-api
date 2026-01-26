import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import { CollaboratorTypeOrmRepositoryMapper } from '@/core/establishment/collaborator/infra/database/typeorm/repositories/collaborator-typeorm-repository.mapper';
import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { CollaboratorSchemaDataBuilder } from '@/core/establishment/collaborator/infra/testing/helpers/collaborator-schema-data-builder';
import { Email } from '@/shared/domain/vos/email.vo';

describe('CollaboratorTypeOrmRepositoryMapper unit tests', () => {
  describe('toEntity', () => {
    it('should map a complete schema to a collaborator entity', () => {
      const mockSchema = CollaboratorSchemaDataBuilder();

      const result = CollaboratorTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result).toBeInstanceOf(Collaborator);
      expect(result.id.value).toBe(mockSchema.id);
      expect(result.name).toBe(mockSchema.name);
      expect(result.email).toBeInstanceOf(Email);
      expect(result.email.value).toBe(mockSchema.email);
      expect(result.active).toBe(mockSchema.active);
      expect(result.roleId.value).toBe(mockSchema.role.id);
      expect(result.establishmentId.value).toBe(mockSchema.establishment.id);
    });

    it('should map audit fields correctly', () => {
      const mockSchema = CollaboratorSchemaDataBuilder();

      const result = CollaboratorTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.audit?.createdAt).toBe(mockSchema.createdAt);
      expect(result.audit?.updatedAt).toBe(mockSchema.updatedAt);
      expect(result.audit?.deletedAt).toBe(mockSchema.deletedAt);
      expect(result.audit?.createdBy?.value).toBe(mockSchema.createdBy?.id);
      expect(result.audit?.updatedBy?.value).toBe(mockSchema.updatedBy?.id);
      expect(result.audit?.deletedBy).toBeNull();
    });

    it('should handle null deletedBy in audit fields', () => {
      const mockSchema = CollaboratorSchemaDataBuilder({ deletedBy: null });

      const result = CollaboratorTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.audit?.deletedBy).toBeNull();
    });
  });

  describe('toSchema', () => {
    it('should map a complete collaborator entity to schema', () => {
      const mockEntity = CollaboratorDataBuilder();

      const result = CollaboratorTypeOrmRepositoryMapper.toSchema(mockEntity);

      expect(result).toBeInstanceOf(CollaboratorSchema);
      expect(result.id).toBe(mockEntity.id.value);
      expect(result.name).toBe(mockEntity.name);
      expect(result.email).toBe(mockEntity.email.value);
      expect(result.active).toBe(mockEntity.active);
      expect(result.role.id).toBe(mockEntity.roleId.value);
      expect(result.establishment.id).toBe(mockEntity.establishmentId.value);
    });

    it('should map audit fields correctly', () => {
      const mockEntity = CollaboratorDataBuilder();

      const result = CollaboratorTypeOrmRepositoryMapper.toSchema(mockEntity);

      expect(result.createdAt).toBe(mockEntity.audit?.createdAt);
      expect(result.updatedAt).toBe(mockEntity.audit?.updatedAt);
      expect(result.deletedAt).toBe(mockEntity.audit?.deletedAt);
      expect(result.createdBy?.id).toBe(mockEntity.audit?.createdBy?.value);
      expect(result.updatedBy?.id).toBe(mockEntity.audit?.updatedBy?.value);
      expect(result.deletedBy?.id).toBe(mockEntity.audit?.deletedBy?.value);
    });

    it('should maintain consistency in round-trip conversion', () => {
      const originalEntity = CollaboratorDataBuilder();
      const schema =
        CollaboratorTypeOrmRepositoryMapper.toSchema(originalEntity);
      const roundTripEntity =
        CollaboratorTypeOrmRepositoryMapper.toEntity(schema);

      expect(roundTripEntity.id.value).toBe(originalEntity.id.value);
      expect(roundTripEntity.name).toBe(originalEntity.name);
      expect(roundTripEntity.email.value).toBe(originalEntity.email.value);
      expect(roundTripEntity.active).toBe(originalEntity.active);
    });
  });
});

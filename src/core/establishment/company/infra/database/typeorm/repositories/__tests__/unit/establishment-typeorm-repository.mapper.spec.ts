import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { EstablishmentTypeOrmRepositoryMapper } from '@/core/establishment/company/infra/database/typeorm/repositories/establishment-typeorm-repository.mapper';
import { EstablishmentThemeSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment-theme.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { EstablishmentSchemaDataBuilder } from '@/core/establishment/company/infra/testing/helpers/establishment-schema-data-builder';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';

describe('EstablishmentTypeOrmRepositoryMapper unit tests', () => {
  describe('toEntity', () => {
    it('should map a complete schema to an establishment entity', () => {
      const mockSchema = EstablishmentSchemaDataBuilder();

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result).toBeInstanceOf(Establishment);
      expect(result.id.value).toBe(mockSchema.id);
      expect(result.name).toBe(mockSchema.name);
      expect(result.cnpj.value).toBe(mockSchema.cnpj);
      expect(result.active).toBe(mockSchema.active);
      expect(result.description).toBe(mockSchema.description);
      expect(result.showRelatedProducts).toBe(mockSchema.showRelatedProducts);
    });

    it('should set active as false when schema.active is null', () => {
      const mockSchema = EstablishmentSchemaDataBuilder({ active: null });

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.active).toBe(false);
    });

    it('should set showRelatedProducts as false when schema value is null', () => {
      const mockSchema = EstablishmentSchemaDataBuilder({
        showRelatedProducts: null,
      });

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.showRelatedProducts).toBe(false);
    });

    it('should correctly map address from schema', () => {
      const mockSchema = EstablishmentSchemaDataBuilder();

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.address.cityId.value).toBe(mockSchema.city.id);
      expect(result.address.neighborhood).toBe(mockSchema.neighborhood);
      expect(result.address.postalCode.value).toBe(mockSchema.postalCode);
      expect(result.address.street).toBe(mockSchema.street);
      expect(result.address.streetNumber).toBe(mockSchema.streetNumber);
    });

    it('should correctly map coordinates from schema', () => {
      const mockSchema = EstablishmentSchemaDataBuilder();

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.coordinates.latitude).toBe(mockSchema.latitude);
      expect(result.coordinates.longitude).toBe(mockSchema.longitude);
    });

    it('should correctly map responsible from schema', () => {
      const mockSchema = EstablishmentSchemaDataBuilder();

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.responsible.name).toBe(mockSchema.responsibleName);
      expect(result.responsible.cpf.value).toBe(mockSchema.responsibleCpf);
      expect(result.responsible.phoneNumber.value).toBe(
        mockSchema.responsiblePhoneNumber,
      );
    });

    it('should correctly map theme from schema', () => {
      const mockSchema = EstablishmentSchemaDataBuilder();

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.theme).toBeDefined();
      expect(result.theme.primaryColor.value).toBe(
        mockSchema.theme.primaryColor,
      );
      expect(result.theme.font.name).toBe(mockSchema.theme.font.name);
    });

    it('should create default theme when themes is null', () => {
      const mockSchema = EstablishmentSchemaDataBuilder();

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.theme).toBeDefined();
    });

    it('should map payer when all payer fields are present', () => {
      const mockSchema = EstablishmentSchemaDataBuilder({
        payerName: 'John Doe',
        payerEmail: 'john@example.com',
      });

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.payer).toBeDefined();
      expect(result.payer?.name).toBe('John Doe');
      expect(result.payer?.email.value).toBe('john@example.com');
    });

    it('should return null payer when payer fields are missing', () => {
      const mockSchema = EstablishmentSchemaDataBuilder({
        payerName: null,
        payerEmail: null,
      });

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.payer).toBeNull();
    });

    it('should map audit fields correctly', () => {
      const createdAt = new Date('2024-01-01');
      const updatedAt = new Date('2024-01-02');
      const mockSchema = EstablishmentSchemaDataBuilder({
        createdAt,
        updatedAt,
      });

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.audit?.createdAt).toBe(createdAt);
      expect(result.audit?.updatedAt).toBe(updatedAt);
    });
  });

  describe('toSchema', () => {
    it('should map a complete establishment to schema', () => {
      const mockEstablishment = EstablishmentDataBuilder();
      const fontId = 'font-123';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result).toBeInstanceOf(EstablishmentSchema);
      expect(result.id).toBe(mockEstablishment.id.value);
      expect(result.name).toBe(mockEstablishment.name);
      expect(result.cnpj).toBe(mockEstablishment.cnpj.value);
      expect(result.active).toBe(mockEstablishment.active);
    });

    it('should map address fields correctly', () => {
      const mockEstablishment = EstablishmentDataBuilder();
      const fontId = 'font-123';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result.postalCode).toBe(
        mockEstablishment.address.postalCode.value,
      );
      expect(result.neighborhood).toBe(mockEstablishment.address.neighborhood);
      expect(result.street).toBe(mockEstablishment.address.street);
      expect(result.streetNumber).toBe(mockEstablishment.address.streetNumber);
      expect(result.city.id).toBe(mockEstablishment.address.cityId.value);
    });

    it('should map coordinates correctly', () => {
      const mockEstablishment = EstablishmentDataBuilder();
      const fontId = 'font-123';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result.latitude).toBe(mockEstablishment.coordinates.latitude);
      expect(result.longitude).toBe(mockEstablishment.coordinates.longitude);
    });

    it('should map responsible fields correctly', () => {
      const mockEstablishment = EstablishmentDataBuilder();
      const fontId = 'font-123';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result.responsibleName).toBe(mockEstablishment.responsible.name);
      expect(result.responsibleCpf).toBe(
        mockEstablishment.responsible.cpf.value,
      );
      expect(result.responsiblePhoneNumber).toBe(
        mockEstablishment.responsible.phoneNumber.value,
      );
    });

    it('should map theme correctly with provided fontId', () => {
      const mockEstablishment = EstablishmentDataBuilder();
      const fontId = 'font-xyz';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result.theme).toBeInstanceOf(EstablishmentThemeSchema);
      expect(result.theme.primaryColor).toBe(
        mockEstablishment.theme.primaryColor.value,
      );
      expect(result.theme.font.id).toBe(fontId);
      expect(result.theme.font.name).toBe(mockEstablishment.theme.font.name);
    });

    it('should set payer fields as null when payer is not present', () => {
      const mockEstablishment = EstablishmentDataBuilder({ payer: null });
      const fontId = 'font-123';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result.payerName).toBeNull();
      expect(result.payerEmail).toBeNull();
    });

    it('should map audit fields correctly', () => {
      const createdAt = new Date('2024-01-01');
      const updatedAt = new Date('2024-01-02');
      const mockEstablishment = EstablishmentDataBuilder({
        audit: { createdAt, updatedAt },
      });
      const fontId = 'font-123';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result.createdAt).toBe(createdAt);
      expect(result.updatedAt).toBe(updatedAt);
    });

    it('should map plan correctly', () => {
      const mockEstablishment = EstablishmentDataBuilder();
      const fontId = 'font-123';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result.plan).toBeInstanceOf(PlanSchema);
      expect(result.plan.id).toBe(mockEstablishment.planId.value);
    });
  });
});

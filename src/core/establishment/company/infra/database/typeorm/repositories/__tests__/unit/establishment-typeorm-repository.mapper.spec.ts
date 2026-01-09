import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { EstablishmentTypeOrmRepositoryMapper } from '@/core/establishment/company/infra/database/typeorm/repositories/establishment-typeorm-repository.mapper';
import { EstablishmentThemeSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment-theme.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { EstablishmentSchemaDataBuilder } from '@/core/establishment/company/infra/testing/helpers/establishment-schema-data-builder';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { Email } from '@/shared/domain/vos/email.vo';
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
        payerDocument: '12345678900',
        payerDocumentType: 'CPF',
        payerEmail: 'john@example.com',
      });

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.payer).toBeDefined();
      expect(result.payer?.name).toBe('John Doe');
      expect(result.payer?.document).toBeInstanceOf(Cpf);
      expect(result.payer?.email.value).toBe('john@example.com');
    });

    it('should return null payer when payer fields are missing', () => {
      const mockSchema = EstablishmentSchemaDataBuilder({
        payerName: null,
        payerDocument: null,
        payerDocumentType: null,
        payerEmail: null,
      });

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.payer).toBeNull();
    });

    it('should create CNPJ document when payerDocumentType is CNPJ', () => {
      const mockSchema = EstablishmentSchemaDataBuilder({
        payerDocumentType: 'CNPJ',
        payerDocument: '12345678000190',
      });

      const result = EstablishmentTypeOrmRepositoryMapper.toEntity(mockSchema);

      expect(result.payer?.document).toBeInstanceOf(Cnpj);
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

    it('should map payer with CPF document type', () => {
      const mockEstablishment = EstablishmentDataBuilder({
        payer: new Payer({
          name: 'Jane Doe',
          document: new Cpf('12345678900'),
          email: new Email('jane@example.com'),
        }),
      });
      const fontId = 'font-123';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result.payerName).toBe('Jane Doe');
      expect(result.payerDocument).toBe('12345678900');
      expect(result.payerDocumentType).toBe('CPF');
      expect(result.payerEmail).toBe('jane@example.com');
    });

    it('should map payer with CNPJ document type', () => {
      const mockEstablishment = EstablishmentDataBuilder({
        payer: new Payer({
          name: 'Company Inc',
          document: new Cnpj('12345678000190'),
          email: new Email('company@example.com'),
        }),
      });
      const fontId = 'font-123';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result.payerName).toBe('Company Inc');
      expect(result.payerDocument).toBe('12345678000190');
      expect(result.payerDocumentType).toBe('CNPJ');
      expect(result.payerEmail).toBe('company@example.com');
    });

    it('should set payer fields as null when payer is not present', () => {
      const mockEstablishment = EstablishmentDataBuilder({ payer: null });
      const fontId = 'font-123';

      const result = EstablishmentTypeOrmRepositoryMapper.toSchema(
        mockEstablishment,
        fontId,
      );

      expect(result.payerName).toBeNull();
      expect(result.payerDocument).toBeNull();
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

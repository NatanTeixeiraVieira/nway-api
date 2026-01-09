import {
  Establishment,
  EstablishmentAudit,
} from '@/core/establishment/company/domain/entities/establishment.aggregate';
import {
  EstablishmentFactory,
  EstablishmentRegisterCommand,
} from '@/core/establishment/company/domain/factories/establishment.factory';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { EstablishmentValidatorFactory } from '@/core/establishment/company/domain/validators/establishment.validator';
import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Coordinates } from '@/shared/domain/vos/coordinates.vo';
import { Id } from '@/shared/domain/vos/id.vo';

jest.mock(
  '@/core/establishment/company/domain/factories/establishment.factory',
);
jest.mock(
  '@/core/establishment/company/domain/validators/establishment.validator',
);
jest.mock('@/shared/domain/validators/class-validator-fields');

describe('Establishment unit tests', () => {
  let mockRegisterFromCommand: jest.SpyInstance;
  let mockValidatorFactoryCreate: jest.SpyInstance;
  let mockValidator: {
    validate: jest.Mock;
  };
  let mockValidate: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    mockRegisterFromCommand = jest.spyOn(
      EstablishmentFactory,
      'registerFromCommand',
    );

    mockValidate = jest.fn().mockReturnValue(true);
    mockValidator = {
      validate: mockValidate,
    };

    mockValidatorFactoryCreate = jest
      .spyOn(EstablishmentValidatorFactory, 'create')
      .mockReturnValue(mockValidator as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('register', () => {
    it('should call EstablishmentFactory.registerFromCommand with the provided command', () => {
      const command: EstablishmentRegisterCommand = {
        postalCode: '01310100',
        cityId: new Id(),
        neighborhood: 'Centro',
        street: 'Avenida Paulista',
        streetNumber: '1000',
        complement: null,
        cnpj: '11222333000181',
        longitude: -46.6333,
        latitude: -23.5505,
        corporateReason: 'Minha Razão Social LTDA',
        establishmentPhoneNumber: '5511987654321',
        establishmentName: 'Meu Estabelecimento',
        planId: new Id(),
        responsibleCpf: '12345678909',
        responsibleName: 'João Silva',
        responsiblePhoneNumber: '5511999887766',
        slug: 'meu-estabelecimento',
      };

      const expectedEstablishment = EstablishmentDataBuilder();
      mockRegisterFromCommand.mockReturnValue(expectedEstablishment);

      const result = Establishment.register(command);

      expect(mockRegisterFromCommand).toHaveBeenCalledTimes(1);
      expect(mockRegisterFromCommand).toHaveBeenCalledWith(command);
      expect(result).toBe(expectedEstablishment);
    });
  });

  describe('constructor and validate', () => {
    it('should create an Establishment instance and call validate', () => {
      const props = EstablishmentDataBuilder();
      const { id, ...propsWithoutId } = props.toJSON();

      mockValidatorFactoryCreate.mockClear();
      mockValidate.mockClear();

      const establishment = new Establishment({
        ...propsWithoutId,
        audit: props.audit,
      });

      expect(establishment).toBeInstanceOf(Establishment);
      expect(mockValidatorFactoryCreate).toHaveBeenCalledTimes(1);
      expect(mockValidate).toHaveBeenCalledWith(
        establishment.notification,
        establishment,
        undefined,
      );
    });
  });

  describe('copyErrors', () => {
    it('should copy errors from value objects to establishment notification', () => {
      const props = EstablishmentDataBuilder();
      const { id, cnpj, coordinates, ...propsWithoutId } = props.toJSON();

      const invalidCnpj = new Cnpj('invalid-cnpj');
      const invalidCoordinates = new Coordinates({
        latitude: 91,
        longitude: 0,
      });

      const establishment = new Establishment({
        ...propsWithoutId,
        cnpj: invalidCnpj,
        coordinates: invalidCoordinates,
        audit: props.audit,
      });

      expect(establishment.notification.hasErrors()).toBeTruthy();
      const errors = establishment.notification.toJSON();
      expect(errors).toContainEqual({
        cnpj: [ErrorCode.INVALID_CNPJ],
      });
      expect(errors).toContainEqual({
        coordinates: [ErrorCode.INVALID_COORDINATES],
      });
    });

    it('should not copy errors when value object is null', () => {
      const props = EstablishmentDataBuilder({
        payer: null,
      });
      const { id, ...propsWithoutId } = props.toJSON();

      const establishment = new Establishment({
        ...propsWithoutId,
        audit: props.audit,
      });

      expect(establishment.payer).toBeNull();
    });
  });

  describe('inherited properties', () => {
    it('should have id and audit properties', () => {
      const props = EstablishmentDataBuilder();
      const { id, ...propsWithoutId } = props.toJSON();
      const audit: EstablishmentAudit = {
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };

      const establishment = new Establishment({
        ...propsWithoutId,
        id: 'custom-id',
        audit,
      });

      expect(establishment.id.value).toBe('custom-id');
      expect(establishment.audit?.createdAt).toEqual(audit.createdAt);
      expect(establishment.audit?.updatedAt).toEqual(audit.updatedAt);
    });

    it('should have hasErrors method', () => {
      const props = EstablishmentDataBuilder();
      const { id, ...propsWithoutId } = props.toJSON();

      const establishment = new Establishment({
        ...propsWithoutId,
        audit: props.audit,
      });

      expect(typeof establishment.hasErrors()).toBe('boolean');
      establishment.notification.addError('TEST_ERROR', 'name');
      expect(establishment.hasErrors()).toBeTruthy();
    });
  });
});

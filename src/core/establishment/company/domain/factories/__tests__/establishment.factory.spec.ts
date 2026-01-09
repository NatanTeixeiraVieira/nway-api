import {
  Establishment,
  EstablishmentAudit,
} from '@/core/establishment/company/domain/entities/establishment.aggregate';
import {
  EstablishmentFactory,
  EstablishmentRegisterCommand,
} from '@/core/establishment/company/domain/factories/establishment.factory';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Responsible } from '@/core/establishment/company/domain/vos/responsible.vo';
import { Slug } from '@/core/establishment/company/domain/vos/slug.vo';
import { Theme } from '@/core/establishment/company/domain/vos/theme.vo';
import { Address } from '@/shared/domain/vos/address.vo';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Coordinates } from '@/shared/domain/vos/coordinates.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';

describe('EstablishmentFactory unit tests', () => {
  describe('registerFromCommand', () => {
    const createValidCommand = (): EstablishmentRegisterCommand => ({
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
    });

    it('should create an Establishment from a valid command', () => {
      const command = createValidCommand();

      const establishment = EstablishmentFactory.registerFromCommand(command);

      expect(establishment).toBeInstanceOf(Establishment);
      expect(establishment.name).toBe(command.establishmentName);
      expect(establishment.corporateReason).toBe(command.corporateReason);
      expect(establishment.cnpj.value).toBe(command.cnpj);
      expect(establishment.slug.value).toBe(command.slug);
      expect(establishment.phoneNumber.value).toBe(
        command.establishmentPhoneNumber,
      );
      expect(establishment.address.postalCode.value).toBe(command.postalCode);
      expect(establishment.address.neighborhood).toBe(command.neighborhood);
      expect(establishment.address.street).toBe(command.street);
      expect(establishment.address.streetNumber).toBe(command.streetNumber);
      expect(establishment.address.cityId).toBe(command.cityId);
      expect(establishment.coordinates.latitude).toBe(command.latitude);
      expect(establishment.coordinates.longitude).toBe(command.longitude);
      expect(establishment.planId).toBe(command.planId);
      expect(establishment.responsible.name).toBe(command.responsibleName);
      expect(establishment.responsible.cpf.value).toBe(command.responsibleCpf);
      expect(establishment.responsible.phoneNumber.value).toBe(
        command.responsiblePhoneNumber,
      );
    });

    it('should set default values correctly', () => {
      const command = createValidCommand();

      const establishment = EstablishmentFactory.registerFromCommand(command);

      expect(establishment.active).toBeFalsy();
      expect(establishment.description).toBeNull();
      expect(establishment.nextDueDate).toBeNull();
      expect(establishment.payer).toBeNull();
      expect(establishment.showRelatedProducts).toBeFalsy();
      expect(establishment.theme).toBeInstanceOf(Theme);
      expect(establishment.logoImagePath).toBeNull();
    });

    it('should set complement to null when not provided', () => {
      const command = createValidCommand();
      delete command.complement;

      const establishment = EstablishmentFactory.registerFromCommand(command);

      expect(establishment.complement).toBeNull();
    });

    it('should set complement to null when explicitly null', () => {
      const command = createValidCommand();
      command.complement = null;

      const establishment = EstablishmentFactory.registerFromCommand(command);

      expect(establishment.complement).toBeNull();
    });

    it('should set complement when provided', () => {
      const command = createValidCommand();
      command.complement = 'Sala 101';

      const establishment = EstablishmentFactory.registerFromCommand(command);

      expect(establishment.complement).toBe('Sala 101');
    });

    it('should create audit with createdAt and updatedAt', () => {
      const command = createValidCommand();
      const beforeDate = new Date();

      const establishment = EstablishmentFactory.registerFromCommand(command);

      const afterDate = new Date();

      expect(establishment.audit).toBeDefined();
      expect(establishment.audit?.createdAt).toBeInstanceOf(Date);
      expect(establishment.audit?.updatedAt).toBeInstanceOf(Date);
      expect(establishment.audit?.createdAt.getTime()).toBeGreaterThanOrEqual(
        beforeDate.getTime(),
      );
      expect(establishment.audit?.createdAt.getTime()).toBeLessThanOrEqual(
        afterDate.getTime(),
      );
      expect(establishment.audit?.updatedAt.getTime()).toBeGreaterThanOrEqual(
        beforeDate.getTime(),
      );
      expect(establishment.audit?.updatedAt.getTime()).toBeLessThanOrEqual(
        afterDate.getTime(),
      );
    });

    it('should create all value objects correctly', () => {
      const command = createValidCommand();

      const establishment = EstablishmentFactory.registerFromCommand(command);

      expect(establishment.address).toBeInstanceOf(Address);
      expect(establishment.address.postalCode).toBeInstanceOf(PostalCode);
      expect(establishment.cnpj).toBeInstanceOf(Cnpj);
      expect(establishment.coordinates).toBeInstanceOf(Coordinates);
      expect(establishment.phoneNumber).toBeInstanceOf(PhoneNumber);
      expect(establishment.responsible).toBeInstanceOf(Responsible);
      expect(establishment.slug).toBeInstanceOf(Slug);
      expect(establishment.theme).toBeInstanceOf(Theme);
    });

    it('should create a valid Establishment instance', () => {
      const command = createValidCommand();

      const establishment = EstablishmentFactory.registerFromCommand(command);

      expect(establishment).toBeDefined();
      expect(establishment.id).toBeInstanceOf(Id);
      expect(establishment.id.value).toBeDefined();
    });
  });

  describe('createFromProps', () => {
    it('should create an Establishment from props', () => {
      const props = EstablishmentDataBuilder();
      const audit: EstablishmentAudit = {
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };
      const { id, ...propsWithoutId } = props.toJSON();

      const establishment = EstablishmentFactory.createFromProps({
        ...propsWithoutId,
        audit,
      });

      expect(establishment).toBeInstanceOf(Establishment);
      expect(establishment.name).toBe(props.name);
      expect(establishment.corporateReason).toBe(props.corporateReason);
      expect(establishment.cnpj.value).toBe(props.cnpj.value);
      expect(establishment.slug.value).toBe(props.slug.value);
      expect(establishment.phoneNumber.value).toBe(props.phoneNumber.value);
      expect(establishment.address.postalCode.value).toBe(
        props.address.postalCode.value,
      );
      expect(establishment.address.neighborhood).toBe(
        props.address.neighborhood,
      );
      expect(establishment.address.street).toBe(props.address.street);
      expect(establishment.address.streetNumber).toBe(
        props.address.streetNumber,
      );
      expect(establishment.coordinates.latitude).toBe(
        props.coordinates.latitude,
      );
      expect(establishment.coordinates.longitude).toBe(
        props.coordinates.longitude,
      );
      expect(establishment.planId.value).toBe(props.planId.value);
      expect(establishment.responsible.name).toBe(props.responsible.name);
      expect(establishment.responsible.cpf.value).toBe(
        props.responsible.cpf.value,
      );
      expect(establishment.responsible.phoneNumber.value).toBe(
        props.responsible.phoneNumber.value,
      );
      expect(establishment.active).toBe(props.active);
      expect(establishment.description).toBe(props.description);
      expect(establishment.complement).toBe(props.complement);
      expect(establishment.showRelatedProducts).toBe(props.showRelatedProducts);
      expect(establishment.payer).toBe(props.payer);
      expect(establishment.nextDueDate).toBe(props.nextDueDate);
      expect(establishment.logoImagePath).toBe(props.logoImagePath);
      expect(establishment.theme).toBe(props.theme);
    });

    it('should preserve audit from props', () => {
      const props = EstablishmentDataBuilder();
      const audit: EstablishmentAudit = {
        createdAt: new Date('2024-01-01T10:00:00Z'),
        updatedAt: new Date('2024-01-02T15:30:00Z'),
      };
      const { id, ...propsWithoutId } = props.toJSON();

      const establishment = EstablishmentFactory.createFromProps({
        ...propsWithoutId,
        audit,
      });

      expect(establishment.audit).toBeDefined();
      expect(establishment.audit?.createdAt).toEqual(audit.createdAt);
      expect(establishment.audit?.updatedAt).toEqual(audit.updatedAt);
    });

    it('should allow custom id from props', () => {
      const props = EstablishmentDataBuilder();
      const customId = '550e8400-e29b-41d4-a716-446655440000';
      const audit: EstablishmentAudit = {
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };
      const { id, ...propsWithoutId } = props.toJSON();

      const establishment = EstablishmentFactory.createFromProps({
        ...propsWithoutId,
        id: customId,
        audit,
      });

      expect(establishment.id.value).toBe(customId);
    });

    it('should create a new id when not provided in props', () => {
      const props = EstablishmentDataBuilder();
      const audit: EstablishmentAudit = {
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };
      const { id, ...propsWithoutId } = props.toJSON();

      const establishment = EstablishmentFactory.createFromProps({
        ...propsWithoutId,
        audit,
      });

      expect(establishment.id).toBeInstanceOf(Id);
      expect(establishment.id.value).toBeDefined();
      expect(establishment.id.value).not.toBe(props.id.value);
    });

    it('should create all value objects from props', () => {
      const props = EstablishmentDataBuilder();
      const audit: EstablishmentAudit = {
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };
      const { id, ...propsWithoutId } = props.toJSON();

      const establishment = EstablishmentFactory.createFromProps({
        ...propsWithoutId,
        audit,
      });

      expect(establishment.address).toBeInstanceOf(Address);
      expect(establishment.cnpj).toBeInstanceOf(Cnpj);
      expect(establishment.coordinates).toBeInstanceOf(Coordinates);
      expect(establishment.phoneNumber).toBeInstanceOf(PhoneNumber);
      expect(establishment.responsible).toBeInstanceOf(Responsible);
      expect(establishment.slug).toBeInstanceOf(Slug);
      expect(establishment.theme).toBeInstanceOf(Theme);
    });
  });

  describe('helpers', () => {
    it('createPostalCode should return a PostalCode vo', () => {
      const postalCode = EstablishmentFactory.createPostalCode('01310100');

      expect(postalCode).toBeInstanceOf(PostalCode);
      expect(postalCode.value).toBe('01310100');
    });

    it('createAddress should return an Address vo', () => {
      const cityId = new Id();
      const postalCode = new PostalCode('01310100');

      const address = EstablishmentFactory.createAddress({
        cityId,
        neighborhood: 'Centro',
        postalCode,
        street: 'Avenida Paulista',
        streetNumber: '1000',
      });

      expect(address).toBeInstanceOf(Address);
      expect(address.cityId).toBe(cityId);
      expect(address.postalCode).toBe(postalCode);
    });

    it('createCnpj should return a Cnpj vo', () => {
      const cnpj = EstablishmentFactory.createCnpj('11222333000181');

      expect(cnpj).toBeInstanceOf(Cnpj);
      expect(cnpj.value).toBe('11222333000181');
    });

    it('createCoordinates should return Coordinates vo', () => {
      const coords = EstablishmentFactory.createCoordinates({
        latitude: -23.5505,
        longitude: -46.6333,
      });

      expect(coords).toBeInstanceOf(Coordinates);
      expect(coords.latitude).toBe(-23.5505);
      expect(coords.longitude).toBe(-46.6333);
    });

    it('createPhoneNumber should return PhoneNumber vo', () => {
      const phone = EstablishmentFactory.createPhoneNumber('5511987654321');

      expect(phone).toBeInstanceOf(PhoneNumber);
      expect(phone.value).toBe('5511987654321');
    });

    it('createResponsible should return Responsible vo', () => {
      const responsible = EstablishmentFactory.createResponsible({
        cpf: '12345678909',
        name: 'João Silva',
        phoneNumber: '5511999887766',
      });

      expect(responsible).toBeInstanceOf(Responsible);
      expect(responsible.name).toBe('João Silva');
      expect(responsible.cpf.value).toBe('12345678909');
      expect(responsible.phoneNumber.value).toBe('5511999887766');
    });

    it('createSlug should return Slug vo', () => {
      const slug = EstablishmentFactory.createSlug('meu-estabelecimento');

      expect(slug).toBeInstanceOf(Slug);
      expect(slug.value).toBe('meu-estabelecimento');
    });

    it('createTheme should return Theme with default font', () => {
      const theme = EstablishmentFactory.createTheme();

      expect(theme).toBeInstanceOf(Theme);
      expect(theme.font.name).toBe('Inter');
      expect(theme.font.size).toBe(16);
    });
  });
});

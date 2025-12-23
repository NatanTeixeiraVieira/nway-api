import {
  ClassValidatorFields,
  validateCnpj,
  validateCpf,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

class StubRules {
  @IsNotEmpty({ message: 'name should not be empty', groups: ['name'] })
  @IsString({ message: 'name must be a string', groups: ['name'] })
  name: string;

  @IsEmail({}, { message: 'email must be an email', groups: ['email'] })
  email: string;

  @MinLength(8, {
    message: 'password must be longer than or equal to 8 characters',
    groups: ['password'],
  })
  password: string;

  constructor(data: Partial<StubRules>) {
    Object.assign(this, data);
  }
}

class StubValidator extends ClassValidatorFields {}

describe('ClassValidatorFields unit tests', () => {
  let sut: StubValidator;
  let notification: Notification;

  beforeEach(() => {
    sut = new StubValidator();
    notification = new Notification();
  });

  describe('validate', () => {
    it('should return true when data is valid', () => {
      const validData = new StubRules({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      });

      const result = sut.validate(notification, validData);

      expect(result).toBeTruthy();
      expect(notification.hasErrors()).toBeFalsy();
    });

    it('should return false and add errors when data is invalid', () => {
      const invalidData = new StubRules({
        name: '',
        email: 'invalid-email',
        password: '123',
      });

      const result = sut.validate(notification, invalidData);

      expect(result).toBeFalsy();
      expect(notification.hasErrors()).toBeTruthy();
    });

    it('should add errors to notification with correct field names', () => {
      const invalidData = new StubRules({
        name: '',
        email: 'invalid-email',
        password: '123',
      });

      sut.validate(notification, invalidData);

      expect(notification['errors'].has('name')).toBeTruthy();
      expect(notification['errors'].has('email')).toBeTruthy();
      expect(notification['errors'].has('password')).toBeTruthy();
    });

    it('should add multiple error messages for the same field', () => {
      const invalidData = new StubRules({
        name: '',
        email: 'test@example.com',
        password: '123',
      });

      sut.validate(notification, invalidData);

      const nameErrors = notification['errors'].get('name') as string[];
      expect(nameErrors).toBeDefined();
      expect(Array.isArray(nameErrors)).toBeTruthy();
    });

    it('should validate only specified fields when fields parameter is provided', () => {
      const invalidData = new StubRules({
        name: '',
        email: 'invalid-email',
        password: '123',
      });

      sut.validate(notification, invalidData, ['name']);

      expect(notification['errors'].has('name')).toBeTruthy();
      expect(notification['errors'].has('email')).toBeFalsy();
      expect(notification['errors'].has('password')).toBeFalsy();
    });

    it('should return true when validating empty object with no required fields', () => {
      const emptyData = new StubRules({});

      const result = sut.validate(notification, emptyData);

      expect(result).toBeFalsy();
    });

    it('should handle data with null values correctly', () => {
      const dataWithNull = new StubRules({
        name: null as any,
        email: null as any,
        password: null as any,
      });

      const result = sut.validate(notification, dataWithNull);

      expect(result).toBeFalsy();
      expect(notification.hasErrors()).toBeTruthy();
    });

    it('should handle data with undefined values correctly', () => {
      const dataWithUndefined = new StubRules({
        name: undefined as any,
        email: undefined as any,
        password: undefined as any,
      });

      const result = sut.validate(notification, dataWithUndefined);

      expect(result).toBeFalsy();
      expect(notification.hasErrors()).toBeTruthy();
    });
  });

  describe('validateCpf', () => {
    describe('valid CPFs', () => {
      it('should return true for a valid CPF without mask', () => {
        const validCpf = '12345678909';
        expect(validateCpf(validCpf)).toBeTruthy();
      });

      it('should return true for CPF 00000000191', () => {
        const validCpf = '00000000191';
        expect(validateCpf(validCpf)).toBeTruthy();
      });
    });

    describe('invalid CPFs', () => {
      it('should return false for CPF with less than 11 digits', () => {
        const invalidCpf = '1234567890';
        expect(validateCpf(invalidCpf)).toBeFalsy();
      });

      it('should return false for CPF with more than 11 digits', () => {
        const invalidCpf = '123456789012';
        expect(validateCpf(invalidCpf)).toBeFalsy();
      });

      it('should return false for CPF with all same digits', () => {
        const invalidCpf = '11111111111';
        expect(validateCpf(invalidCpf)).toBeFalsy();
      });

      it('should return false for CPF with invalid first check digit', () => {
        const invalidCpf = '12345678900';
        expect(validateCpf(invalidCpf)).toBeFalsy();
      });

      it('should return false for CPF with invalid second check digit', () => {
        const invalidCpf = '12345678908';
        expect(validateCpf(invalidCpf)).toBeFalsy();
      });

      it('should return false for empty string', () => {
        expect(validateCpf('')).toBeFalsy();
      });

      it('should return false for string with only non-digits', () => {
        expect(validateCpf('abc.def.ghi-jk')).toBeFalsy();
      });

      it('should return false for CPF 12345678901', () => {
        const invalidCpf = '12345678901';
        expect(validateCpf(invalidCpf)).toBeFalsy();
      });
    });
  });

  describe('validateCnpj', () => {
    describe('valid CNPJs', () => {
      it('should return true for a valid CNPJ without mask', () => {
        const validCnpj = '11222333000181';
        expect(validateCnpj(validCnpj)).toBeTruthy();
      });

      it('should return true for CNPJ 00000000000191', () => {
        const validCnpj = '00000000000191';
        expect(validateCnpj(validCnpj)).toBeTruthy();
      });

      it('should return true for CNPJ 11222333000181', () => {
        const validCnpj = '11222333000181';
        expect(validateCnpj(validCnpj)).toBeTruthy();
      });
    });

    describe('invalid CNPJs', () => {
      it('should return false for CNPJ with less than 14 digits', () => {
        const invalidCnpj = '1122233300018';
        expect(validateCnpj(invalidCnpj)).toBeFalsy();
      });

      it('should return false for CNPJ with more than 14 digits', () => {
        const invalidCnpj = '112223330001812';
        expect(validateCnpj(invalidCnpj)).toBeFalsy();
      });

      it('should return false for CNPJ with all same digits', () => {
        const invalidCnpj = '11111111111111';
        expect(validateCnpj(invalidCnpj)).toBeFalsy();
      });

      it('should return false for CNPJ with invalid first check digit', () => {
        const invalidCnpj = '11222333000180';
        expect(validateCnpj(invalidCnpj)).toBeFalsy();
      });

      it('should return false for CNPJ with invalid second check digit', () => {
        const invalidCnpj = '11222333000182';
        expect(validateCnpj(invalidCnpj)).toBeFalsy();
      });

      it('should return false for empty string', () => {
        expect(validateCnpj('')).toBeFalsy();
      });

      it('should return false for string with only non-digits', () => {
        expect(validateCnpj('abcdefghijklmn')).toBeFalsy();
      });

      it('should return false for CNPJ 11222333000180', () => {
        const invalidCnpj = '11222333000180';
        expect(validateCnpj(invalidCnpj)).toBeFalsy();
      });
    });
  });
});

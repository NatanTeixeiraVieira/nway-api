import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { validateCpf } from '@/shared/domain/validators/class-validator-fields';
import { Cpf } from '@/shared/domain/vos/cpf.vo';

jest.mock('@/shared/domain/validators/class-validator-fields', () => ({
  validateCpf: jest.fn(),
}));

describe('Cpf unit tests', () => {
  const mockValidateCpf = validateCpf as jest.MockedFunction<
    typeof validateCpf
  >;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('CPF validation', () => {
    it('should create a valid CPF without errors', () => {
      const validCpf = '12345678909';
      mockValidateCpf.mockReturnValue(true);

      const cpf = new Cpf(validCpf);

      expect(cpf.value).toBe(validCpf);
      expect(cpf.notification.hasErrors()).toBeFalsy();
      expect(mockValidateCpf).toHaveBeenCalledWith(validCpf);
      expect(mockValidateCpf).toHaveBeenCalledTimes(1);
    });

    it('should add error when CPF has incorrect size (less than 11 digits)', () => {
      const invalidCpf = '1234567890';
      mockValidateCpf.mockReturnValue(false);

      const cpf = new Cpf(invalidCpf);

      expect(cpf.value).toBe(invalidCpf);
      expect(cpf.notification.hasErrors()).toBeTruthy();
      expect(cpf.notification.toJSON()).toContainEqual({
        cpf: [ErrorCode.INVALID_CPF],
      });
      expect(mockValidateCpf).toHaveBeenCalledWith(invalidCpf);
      expect(mockValidateCpf).toHaveBeenCalledTimes(1);
    });

    it('should add error when CPF has incorrect size (more than 11 digits)', () => {
      const invalidCpf = '123456789091';
      mockValidateCpf.mockReturnValue(false);

      const cpf = new Cpf(invalidCpf);

      expect(cpf.value).toBe(invalidCpf);
      expect(cpf.notification.hasErrors()).toBeTruthy();
      expect(cpf.notification.toJSON()).toContainEqual({
        cpf: [ErrorCode.INVALID_CPF],
      });
      expect(mockValidateCpf).toHaveBeenCalledWith(invalidCpf);
      expect(mockValidateCpf).toHaveBeenCalledTimes(1);
    });

    it('should add error when CPF has all digits equal', () => {
      const invalidCpf = '11111111111';
      mockValidateCpf.mockReturnValue(false);

      const cpf = new Cpf(invalidCpf);

      expect(cpf.value).toBe(invalidCpf);
      expect(cpf.notification.hasErrors()).toBeTruthy();
      expect(cpf.notification.toJSON()).toContainEqual({
        cpf: [ErrorCode.INVALID_CPF],
      });
      expect(mockValidateCpf).toHaveBeenCalledWith(invalidCpf);
      expect(mockValidateCpf).toHaveBeenCalledTimes(1);
    });

    it('should add error when CPF has incorrect check digits', () => {
      const invalidCpf = '12345678900';
      mockValidateCpf.mockReturnValue(false);

      const cpf = new Cpf(invalidCpf);

      expect(cpf.value).toBe(invalidCpf);
      expect(cpf.notification.hasErrors()).toBeTruthy();
      expect(cpf.notification.toJSON()).toContainEqual({
        cpf: [ErrorCode.INVALID_CPF],
      });
      expect(mockValidateCpf).toHaveBeenCalledWith(invalidCpf);
      expect(mockValidateCpf).toHaveBeenCalledTimes(1);
    });

    it('should add error when CPF is empty', () => {
      const invalidCpf = '';
      mockValidateCpf.mockReturnValue(false);

      const cpf = new Cpf(invalidCpf);

      expect(cpf.value).toBe(invalidCpf);
      expect(cpf.notification.hasErrors()).toBeTruthy();
      expect(cpf.notification.toJSON()).toContainEqual({
        cpf: [ErrorCode.INVALID_CPF],
      });
      expect(mockValidateCpf).toHaveBeenCalledWith(invalidCpf);
      expect(mockValidateCpf).toHaveBeenCalledTimes(1);
    });

    it('should add error when CPF contains non-numeric characters', () => {
      const invalidCpf = '1234567890a';
      mockValidateCpf.mockReturnValue(false);

      const cpf = new Cpf(invalidCpf);

      expect(cpf.value).toBe(invalidCpf);
      expect(cpf.notification.hasErrors()).toBeTruthy();
      expect(cpf.notification.toJSON()).toContainEqual({
        cpf: [ErrorCode.INVALID_CPF],
      });
      expect(mockValidateCpf).toHaveBeenCalledWith(invalidCpf);
      expect(mockValidateCpf).toHaveBeenCalledTimes(1);
    });
  });

  describe('equals method', () => {
    it('should return true when CPFs are equal', () => {
      const validCpf = '12345678909';
      mockValidateCpf.mockReturnValue(true);

      const cpf1 = new Cpf(validCpf);
      const cpf2 = new Cpf(validCpf);

      expect(cpf1.equals(cpf2)).toBeTruthy();
    });

    it('should return false when CPFs are different', () => {
      mockValidateCpf.mockReturnValue(true);

      const cpf1 = new Cpf('12345678909');
      const cpf2 = new Cpf('98765432100');

      expect(cpf1.equals(cpf2)).toBeFalsy();
    });

    it('should return false when compared with null', () => {
      mockValidateCpf.mockReturnValue(true);

      const cpf = new Cpf('12345678909');

      expect(cpf.equals(null as any)).toBeFalsy();
    });

    it('should return false when compared with undefined', () => {
      mockValidateCpf.mockReturnValue(true);

      const cpf = new Cpf('12345678909');

      expect(cpf.equals(undefined as any)).toBeFalsy();
    });

    it('should return true when compared with itself', () => {
      mockValidateCpf.mockReturnValue(true);

      const cpf = new Cpf('12345678909');

      expect(cpf.equals(cpf)).toBeTruthy();
    });
  });

  describe('Properties', () => {
    it('should store the value correctly', () => {
      const validCpf = '12345678909';
      mockValidateCpf.mockReturnValue(true);

      const cpf = new Cpf(validCpf);

      expect(cpf.value).toBe(validCpf);
    });

    it('should have a Notification instance', () => {
      mockValidateCpf.mockReturnValue(true);

      const cpf = new Cpf('12345678909');

      expect(cpf.notification).toBeDefined();
      expect(cpf.notification.hasErrors).toBeDefined();
      expect(typeof cpf.notification.hasErrors).toBe('function');
    });
  });
});

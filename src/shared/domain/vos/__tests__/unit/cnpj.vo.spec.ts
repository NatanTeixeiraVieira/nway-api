import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { validateCnpj } from '@/shared/domain/validators/class-validator-fields';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';

jest.mock('@/shared/domain/validators/class-validator-fields', () => ({
  validateCnpj: jest.fn(),
}));

describe('Cnpj unit tests', () => {
  const mockValidateCnpj = validateCnpj as jest.MockedFunction<
    typeof validateCnpj
  >;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('CNPJ validation', () => {
    it('should create a valid CNPJ without errors', () => {
      const validCnpj = '11222333000181';
      mockValidateCnpj.mockReturnValue(true);

      const cnpj = new Cnpj(validCnpj);

      expect(cnpj.value).toBe(validCnpj);
      expect(cnpj.notification.hasErrors()).toBeFalsy();
      expect(mockValidateCnpj).toHaveBeenCalledWith(validCnpj);
      expect(mockValidateCnpj).toHaveBeenCalledTimes(1);
    });

    it('should add error when CNPJ has incorrect size (less than 14 digits)', () => {
      const invalidCnpj = '1122233300018';
      mockValidateCnpj.mockReturnValue(false);

      const cnpj = new Cnpj(invalidCnpj);

      expect(cnpj.value).toBe(invalidCnpj);
      expect(cnpj.notification.hasErrors()).toBeTruthy();
      expect(cnpj.notification['errors'].size).toBe(1);
      expect(cnpj.notification['errors'].get('cnpj')).toStrictEqual([
        ErrorCode.INVALID_CNPJ,
      ]);
      expect(mockValidateCnpj).toHaveBeenCalledWith(invalidCnpj);
      expect(mockValidateCnpj).toHaveBeenCalledTimes(1);
    });

    it('should add error when CNPJ has incorrect size (more than 14 digits)', () => {
      const invalidCnpj = '112223330001811';
      mockValidateCnpj.mockReturnValue(false);

      const cnpj = new Cnpj(invalidCnpj);

      expect(cnpj.value).toBe(invalidCnpj);
      expect(cnpj.notification.hasErrors()).toBeTruthy();
      expect(cnpj.notification['errors'].size).toBe(1);
      expect(cnpj.notification['errors'].get('cnpj')).toStrictEqual([
        ErrorCode.INVALID_CNPJ,
      ]);
      expect(mockValidateCnpj).toHaveBeenCalledWith(invalidCnpj);
      expect(mockValidateCnpj).toHaveBeenCalledTimes(1);
    });

    it('should add error when CNPJ has all digits equal', () => {
      const invalidCnpj = '11111111111111';
      mockValidateCnpj.mockReturnValue(false);

      const cnpj = new Cnpj(invalidCnpj);

      expect(cnpj.value).toBe(invalidCnpj);
      expect(cnpj.notification.hasErrors()).toBeTruthy();
      expect(cnpj.notification['errors'].size).toBe(1);
      expect(cnpj.notification['errors'].get('cnpj')).toStrictEqual([
        ErrorCode.INVALID_CNPJ,
      ]);
      expect(mockValidateCnpj).toHaveBeenCalledWith(invalidCnpj);
      expect(mockValidateCnpj).toHaveBeenCalledTimes(1);
    });

    it('should add error when CNPJ has incorrect check digits', () => {
      const invalidCnpj = '11222333000182';
      mockValidateCnpj.mockReturnValue(false);

      const cnpj = new Cnpj(invalidCnpj);

      expect(cnpj.value).toBe(invalidCnpj);
      expect(cnpj.notification.hasErrors()).toBeTruthy();
      expect(cnpj.notification['errors'].size).toBe(1);
      expect(cnpj.notification['errors'].get('cnpj')).toStrictEqual([
        ErrorCode.INVALID_CNPJ,
      ]);
      expect(mockValidateCnpj).toHaveBeenCalledWith(invalidCnpj);
      expect(mockValidateCnpj).toHaveBeenCalledTimes(1);
    });

    it('should add error when CNPJ is empty', () => {
      const invalidCnpj = '';
      mockValidateCnpj.mockReturnValue(false);

      const cnpj = new Cnpj(invalidCnpj);

      expect(cnpj.value).toBe(invalidCnpj);
      expect(cnpj.notification.hasErrors()).toBeTruthy();
      expect(cnpj.notification['errors'].size).toBe(1);
      expect(cnpj.notification['errors'].get('cnpj')).toStrictEqual([
        ErrorCode.INVALID_CNPJ,
      ]);
      expect(mockValidateCnpj).toHaveBeenCalledWith(invalidCnpj);
      expect(mockValidateCnpj).toHaveBeenCalledTimes(1);
    });

    it('should add error when CNPJ contains non-numeric characters', () => {
      const invalidCnpj = '1122233300018a';
      mockValidateCnpj.mockReturnValue(false);

      const cnpj = new Cnpj(invalidCnpj);

      expect(cnpj.value).toBe(invalidCnpj);
      expect(cnpj.notification.hasErrors()).toBeTruthy();
      expect(cnpj.notification['errors'].size).toBe(1);
      expect(cnpj.notification['errors'].get('cnpj')).toStrictEqual([
        ErrorCode.INVALID_CNPJ,
      ]);
      expect(mockValidateCnpj).toHaveBeenCalledWith(invalidCnpj);
      expect(mockValidateCnpj).toHaveBeenCalledTimes(1);
    });
  });

  describe('equals method', () => {
    it('should return true when CNPJs are equal', () => {
      const validCnpj = '11222333000181';
      mockValidateCnpj.mockReturnValue(true);

      const cnpj1 = new Cnpj(validCnpj);
      const cnpj2 = new Cnpj(validCnpj);

      expect(cnpj1.equals(cnpj2)).toBeTruthy();
    });

    it('should return false when CNPJs are different', () => {
      mockValidateCnpj.mockReturnValue(true);

      const cnpj1 = new Cnpj('11222333000181');
      const cnpj2 = new Cnpj('11444777000161');

      expect(cnpj1.equals(cnpj2)).toBeFalsy();
    });

    it('should return false when compared with null', () => {
      mockValidateCnpj.mockReturnValue(true);

      const cnpj = new Cnpj('11222333000181');

      expect(cnpj.equals(null as any)).toBeFalsy();
    });

    it('should return false when compared with undefined', () => {
      mockValidateCnpj.mockReturnValue(true);

      const cnpj = new Cnpj('11222333000181');

      expect(cnpj.equals(undefined as any)).toBeFalsy();
    });

    it('should return true when compared with itself', () => {
      mockValidateCnpj.mockReturnValue(true);

      const cnpj = new Cnpj('11222333000181');

      expect(cnpj.equals(cnpj)).toBeTruthy();
    });
  });

  describe('Properties', () => {
    it('should store the value correctly', () => {
      const validCnpj = '11222333000181';
      mockValidateCnpj.mockReturnValue(true);

      const cnpj = new Cnpj(validCnpj);

      expect(cnpj.value).toBe(validCnpj);
    });

    it('should have a Notification instance', () => {
      mockValidateCnpj.mockReturnValue(true);

      const cnpj = new Cnpj('11222333000181');

      expect(cnpj.notification).toBeDefined();
      expect(cnpj.notification.hasErrors).toBeDefined();
      expect(typeof cnpj.notification.hasErrors).toBe('function');
    });
  });
});

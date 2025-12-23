import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';

describe('PostalCode unit tests', () => {
  describe('PostalCode validation', () => {
    it('should create a valid postal code without errors', () => {
      const validPostalCode = '01310100';

      const postalCode = new PostalCode(validPostalCode);

      expect(postalCode.value).toBe(validPostalCode);
      expect(postalCode.notification.hasErrors()).toBeFalsy();
    });

    it('should create a valid postal code with different digits without errors', () => {
      const validPostalCode = '12345678';

      const postalCode = new PostalCode(validPostalCode);

      expect(postalCode.value).toBe(validPostalCode);
      expect(postalCode.notification.hasErrors()).toBeFalsy();
    });

    it('should add error when postal code has less than 8 digits', () => {
      const invalidPostalCode = '0131010';

      const postalCode = new PostalCode(invalidPostalCode);

      expect(postalCode.value).toBe(invalidPostalCode);
      expect(postalCode.notification.hasErrors()).toBeTruthy();
      expect(postalCode.notification.toJSON()).toContainEqual({
        postalCode: [ErrorCode.INVALID_POSTAL_CODE],
      });
    });

    it('should add error when postal code has more than 8 digits', () => {
      const invalidPostalCode = '013101001';

      const postalCode = new PostalCode(invalidPostalCode);

      expect(postalCode.value).toBe(invalidPostalCode);
      expect(postalCode.notification.hasErrors()).toBeTruthy();
      expect(postalCode.notification.toJSON()).toContainEqual({
        postalCode: [ErrorCode.INVALID_POSTAL_CODE],
      });
    });

    it('should add error when postal code is empty', () => {
      const invalidPostalCode = '';

      const postalCode = new PostalCode(invalidPostalCode);

      expect(postalCode.value).toBe('');
      expect(postalCode.notification.hasErrors()).toBeTruthy();
      expect(postalCode.notification.toJSON()).toContainEqual({
        postalCode: [ErrorCode.INVALID_POSTAL_CODE],
      });
    });

    it('should add error when postal code has all digits equal to 1', () => {
      const invalidPostalCode = '11111111';

      const postalCode = new PostalCode(invalidPostalCode);

      expect(postalCode.value).toBe(invalidPostalCode);
      expect(postalCode.notification.hasErrors()).toBeTruthy();
      expect(postalCode.notification.toJSON()).toContainEqual({
        postalCode: [ErrorCode.INVALID_POSTAL_CODE],
      });
    });

    it('should add error when postal code has all digits equal to 2', () => {
      const invalidPostalCode = '22222222';

      const postalCode = new PostalCode(invalidPostalCode);

      expect(postalCode.value).toBe(invalidPostalCode);
      expect(postalCode.notification.hasErrors()).toBeTruthy();
      expect(postalCode.notification.toJSON()).toContainEqual({
        postalCode: [ErrorCode.INVALID_POSTAL_CODE],
      });
    });

    it('should add error when postal code has all digits equal to 0', () => {
      const invalidPostalCode = '00000000';

      const postalCode = new PostalCode(invalidPostalCode);

      expect(postalCode.value).toBe(invalidPostalCode);
      expect(postalCode.notification.hasErrors()).toBeTruthy();
      expect(postalCode.notification.toJSON()).toContainEqual({
        postalCode: [ErrorCode.INVALID_POSTAL_CODE],
      });
    });

    it('should add error when postal code has all digits equal to 9', () => {
      const invalidPostalCode = '99999999';

      const postalCode = new PostalCode(invalidPostalCode);

      expect(postalCode.value).toBe(invalidPostalCode);
      expect(postalCode.notification.hasErrors()).toBeTruthy();
      expect(postalCode.notification.toJSON()).toContainEqual({
        postalCode: [ErrorCode.INVALID_POSTAL_CODE],
      });
    });

    it('should accept postal code with repeated digits but not all equal', () => {
      const validPostalCode = '11111112';

      const postalCode = new PostalCode(validPostalCode);

      expect(postalCode.value).toBe(validPostalCode);
      expect(postalCode.notification.hasErrors()).toBeFalsy();
    });

    it('should accept postal code with repeated digits but not all equal (different pattern)', () => {
      const validPostalCode = '12345123';

      const postalCode = new PostalCode(validPostalCode);

      expect(postalCode.value).toBe(validPostalCode);
      expect(postalCode.notification.hasErrors()).toBeFalsy();
    });
  });

  describe('PostalCode normalization', () => {
    it('should remove non-numeric characters from postal code', () => {
      const postalCodeWithFormatting = '01310-100';
      const expectedValue = '01310100';

      const postalCode = new PostalCode(postalCodeWithFormatting);

      expect(postalCode.value).toBe(expectedValue);
      expect(postalCode.notification.hasErrors()).toBeFalsy();
    });

    it('should remove dashes from postal code', () => {
      const postalCodeWithDashes = '01-31-01-00';

      const postalCode = new PostalCode(postalCodeWithDashes);

      expect(postalCode.value).toBe('01310100');
    });

    it('should remove spaces from postal code', () => {
      const postalCodeWithSpaces = '01 31 01 00';

      const postalCode = new PostalCode(postalCodeWithSpaces);

      expect(postalCode.value).toBe('01310100');
    });

    it('should remove all formatting characters from postal code', () => {
      const postalCodeWithAllFormatting = '01.310-100';

      const postalCode = new PostalCode(postalCodeWithAllFormatting);

      expect(postalCode.value).toBe('01310100');
      expect(postalCode.notification.hasErrors()).toBeFalsy();
    });

    it('should remove letters from postal code', () => {
      const postalCodeWithLetters = '01abc310100';

      const postalCode = new PostalCode(postalCodeWithLetters);

      expect(postalCode.value).toBe('01310100');
    });

    it('should keep only numeric characters', () => {
      const postalCodeWithMixedChars = '01-310-100abc';

      const postalCode = new PostalCode(postalCodeWithMixedChars);

      expect(postalCode.value).toBe('01310100');
    });

    it('should normalize postal code with standard Brazilian format', () => {
      const postalCodeFormatted = '01310-100';

      const postalCode = new PostalCode(postalCodeFormatted);

      expect(postalCode.value).toBe('01310100');
      expect(postalCode.notification.hasErrors()).toBeFalsy();
    });
  });

  describe('equals method', () => {
    it('should return true when postal codes are equal', () => {
      const validPostalCode = '01310100';

      const postalCode1 = new PostalCode(validPostalCode);
      const postalCode2 = new PostalCode(validPostalCode);

      expect(postalCode1.equals(postalCode2)).toBeTruthy();
    });

    it('should return true when postal codes are equal after normalization', () => {
      const postalCode1 = new PostalCode('01310100');
      const postalCode2 = new PostalCode('01310-100');

      expect(postalCode1.equals(postalCode2)).toBeTruthy();
    });

    it('should return false when postal codes are different', () => {
      const postalCode1 = new PostalCode('01310100');
      const postalCode2 = new PostalCode('01310101');

      expect(postalCode1.equals(postalCode2)).toBeFalsy();
    });

    it('should return false when compared with null', () => {
      const postalCode = new PostalCode('01310100');

      expect(postalCode.equals(null as any)).toBeFalsy();
    });

    it('should return false when compared with undefined', () => {
      const postalCode = new PostalCode('01310100');

      expect(postalCode.equals(undefined as any)).toBeFalsy();
    });

    it('should return true when compared with itself', () => {
      const postalCode = new PostalCode('01310100');

      expect(postalCode.equals(postalCode)).toBeTruthy();
    });
  });

  describe('Properties', () => {
    it('should store the value correctly', () => {
      const validPostalCode = '01310100';

      const postalCode = new PostalCode(validPostalCode);

      expect(postalCode.value).toBe(validPostalCode);
    });

    it('should have a Notification instance', () => {
      const postalCode = new PostalCode('01310100');

      expect(postalCode.notification).toBeDefined();
      expect(postalCode.notification.hasErrors).toBeDefined();
      expect(typeof postalCode.notification.hasErrors).toBe('function');
    });
  });
});

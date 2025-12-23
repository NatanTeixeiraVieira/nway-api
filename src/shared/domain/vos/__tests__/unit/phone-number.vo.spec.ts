import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';

describe('PhoneNumber unit tests', () => {
  describe('PhoneNumber validation', () => {
    it('should create a valid phone number with 12 digits without errors', () => {
      const validPhoneNumber = '551198765432';

      const phoneNumber = new PhoneNumber(validPhoneNumber);

      expect(phoneNumber.value).toBe(validPhoneNumber);
      expect(phoneNumber.notification.hasErrors()).toBeFalsy();
    });

    it('should create a valid phone number with 13 digits without errors', () => {
      const validPhoneNumber = '5511987654321';

      const phoneNumber = new PhoneNumber(validPhoneNumber);

      expect(phoneNumber.value).toBe(validPhoneNumber);
      expect(phoneNumber.notification.hasErrors()).toBeFalsy();
    });

    it('should add error when phone number has less than 12 digits', () => {
      const invalidPhoneNumber = '55119876543';

      const phoneNumber = new PhoneNumber(invalidPhoneNumber);

      expect(phoneNumber.value).toBe(invalidPhoneNumber);
      expect(phoneNumber.notification.hasErrors()).toBeTruthy();
      expect(phoneNumber.notification.toJSON()).toContainEqual({
        phoneNumber: [ErrorCode.INVALID_PHONE_NUMBER],
      });
    });

    it('should add error when phone number has more than 13 digits', () => {
      const invalidPhoneNumber = '551198765432101';

      const phoneNumber = new PhoneNumber(invalidPhoneNumber);

      expect(phoneNumber.value).toBe(invalidPhoneNumber);
      expect(phoneNumber.notification.hasErrors()).toBeTruthy();
      expect(phoneNumber.notification.toJSON()).toContainEqual({
        phoneNumber: [ErrorCode.INVALID_PHONE_NUMBER],
      });
    });

    it('should add error when phone number does not start with 55', () => {
      const invalidPhoneNumber = '5411987654321';

      const phoneNumber = new PhoneNumber(invalidPhoneNumber);

      expect(phoneNumber.value).toBe(invalidPhoneNumber);
      expect(phoneNumber.notification.hasErrors()).toBeTruthy();
      expect(phoneNumber.notification.toJSON()).toContainEqual({
        phoneNumber: [ErrorCode.INVALID_PHONE_NUMBER],
      });
    });

    it('should add error when phone number starts with 5 but not 55', () => {
      const invalidPhoneNumber = '5119876543210';

      const phoneNumber = new PhoneNumber(invalidPhoneNumber);

      expect(phoneNumber.value).toBe(invalidPhoneNumber);
      expect(phoneNumber.notification.hasErrors()).toBeTruthy();
      expect(phoneNumber.notification.toJSON()).toContainEqual({
        phoneNumber: [ErrorCode.INVALID_PHONE_NUMBER],
      });
    });

    it('should add error when phone number is empty', () => {
      const invalidPhoneNumber = '';

      const phoneNumber = new PhoneNumber(invalidPhoneNumber);

      expect(phoneNumber.value).toBe('');
      expect(phoneNumber.notification.hasErrors()).toBeTruthy();
      expect(phoneNumber.notification.toJSON()).toContainEqual({
        phoneNumber: [ErrorCode.INVALID_PHONE_NUMBER],
      });
    });

    it('should add error when phone number has both invalid length and does not start with 55', () => {
      const invalidPhoneNumber = '54119876543';

      const phoneNumber = new PhoneNumber(invalidPhoneNumber);

      expect(phoneNumber.value).toBe(invalidPhoneNumber);
      expect(phoneNumber.notification.hasErrors()).toBeTruthy();
      const errors = phoneNumber.notification.toJSON();
      const phoneNumberErrors = errors.find(
        (error) => typeof error === 'object' && 'phoneNumber' in error,
      ) as { phoneNumber: string[] };
      expect(phoneNumberErrors.phoneNumber).toContain(
        ErrorCode.INVALID_PHONE_NUMBER,
      );
      expect(phoneNumberErrors.phoneNumber.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('PhoneNumber normalization', () => {
    it('should remove non-numeric characters from phone number', () => {
      const phoneNumberWithFormatting = '(11) 98765-4321';
      const expectedValue = '11987654321';

      const phoneNumber = new PhoneNumber(phoneNumberWithFormatting);

      expect(phoneNumber.value).toBe(expectedValue);
    });

    it('should remove dashes from phone number', () => {
      const phoneNumberWithDashes = '55-11-98765-4321';

      const phoneNumber = new PhoneNumber(phoneNumberWithDashes);

      expect(phoneNumber.value).toBe('5511987654321');
    });

    it('should remove parentheses from phone number', () => {
      const phoneNumberWithParentheses = '55(11)987654321';

      const phoneNumber = new PhoneNumber(phoneNumberWithParentheses);

      expect(phoneNumber.value).toBe('5511987654321');
    });

    it('should remove spaces from phone number', () => {
      const phoneNumberWithSpaces = '55 11 98765 4321';

      const phoneNumber = new PhoneNumber(phoneNumberWithSpaces);

      expect(phoneNumber.value).toBe('5511987654321');
    });

    it('should remove all formatting characters from phone number', () => {
      const phoneNumberWithAllFormatting = '+55 (11) 98765-4321';

      const phoneNumber = new PhoneNumber(phoneNumberWithAllFormatting);

      expect(phoneNumber.value).toBe('5511987654321');
      expect(phoneNumber.notification.hasErrors()).toBeFalsy();
    });

    it('should remove letters from phone number', () => {
      const phoneNumberWithLetters = '55abc11987654321';

      const phoneNumber = new PhoneNumber(phoneNumberWithLetters);

      expect(phoneNumber.value).toBe('5511987654321');
    });

    it('should keep only numeric characters', () => {
      const phoneNumberWithMixedChars = '55-11-98765-4321abc';

      const phoneNumber = new PhoneNumber(phoneNumberWithMixedChars);

      expect(phoneNumber.value).toBe('5511987654321');
    });
  });

  describe('equals method', () => {
    it('should return true when phone numbers are equal', () => {
      const validPhoneNumber = '5511987654321';

      const phoneNumber1 = new PhoneNumber(validPhoneNumber);
      const phoneNumber2 = new PhoneNumber(validPhoneNumber);

      expect(phoneNumber1.equals(phoneNumber2)).toBeTruthy();
    });

    it('should return true when phone numbers are equal after normalization', () => {
      const phoneNumber1 = new PhoneNumber('5511987654321');
      const phoneNumber2 = new PhoneNumber('(55) 11 98765-4321');

      expect(phoneNumber1.equals(phoneNumber2)).toBeTruthy();
    });

    it('should return false when phone numbers are different', () => {
      const phoneNumber1 = new PhoneNumber('5511987654321');
      const phoneNumber2 = new PhoneNumber('5521987654321');

      expect(phoneNumber1.equals(phoneNumber2)).toBeFalsy();
    });

    it('should return false when compared with null', () => {
      const phoneNumber = new PhoneNumber('5511987654321');

      expect(phoneNumber.equals(null as any)).toBeFalsy();
    });

    it('should return false when compared with undefined', () => {
      const phoneNumber = new PhoneNumber('5511987654321');

      expect(phoneNumber.equals(undefined as any)).toBeFalsy();
    });

    it('should return true when compared with itself', () => {
      const phoneNumber = new PhoneNumber('5511987654321');

      expect(phoneNumber.equals(phoneNumber)).toBeTruthy();
    });
  });

  describe('Properties', () => {
    it('should store the value correctly', () => {
      const validPhoneNumber = '5511987654321';

      const phoneNumber = new PhoneNumber(validPhoneNumber);

      expect(phoneNumber.value).toBe(validPhoneNumber);
    });

    it('should have a Notification instance', () => {
      const phoneNumber = new PhoneNumber('5511987654321');

      expect(phoneNumber.notification).toBeDefined();
      expect(phoneNumber.notification.hasErrors).toBeDefined();
      expect(typeof phoneNumber.notification.hasErrors).toBe('function');
    });
  });
});

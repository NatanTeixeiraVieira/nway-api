import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { Email } from '@/shared/domain/vos/email.vo';

describe('Email unit tests', () => {
  describe('Email validation', () => {
    it('should create a valid email without errors', () => {
      const validEmail = 'user@example.com';

      const email = new Email(validEmail);

      expect(email.value).toBe(validEmail);
      expect(email.notification.hasErrors()).toBeFalsy();
    });

    it('should create a valid email with subdomain without errors', () => {
      const validEmail = 'user@mail.example.com';

      const email = new Email(validEmail);

      expect(email.value).toBe(validEmail);
      expect(email.notification.hasErrors()).toBeFalsy();
    });

    it('should create a valid email with numbers in local part without errors', () => {
      const validEmail = 'user123@example.com';

      const email = new Email(validEmail);

      expect(email.value).toBe(validEmail);
      expect(email.notification.hasErrors()).toBeFalsy();
    });

    it('should create a valid email with special characters in local part without errors', () => {
      const validEmail = 'user.name+tag@example.com';

      const email = new Email(validEmail);

      expect(email.value).toBe(validEmail);
      expect(email.notification.hasErrors()).toBeFalsy();
    });

    it('should add error when email is empty', () => {
      const invalidEmail = '';

      const email = new Email(invalidEmail);

      expect(email.value).toBe('');
      expect(email.notification.hasErrors()).toBeTruthy();
      expect(email.notification.toJSON()).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });

    it('should add error when email is only whitespace', () => {
      const invalidEmail = '   ';

      const email = new Email(invalidEmail);

      expect(email.value).toBe('');
      expect(email.notification.hasErrors()).toBeTruthy();
      expect(email.notification.toJSON()).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });

    it('should add error when email is missing @ symbol', () => {
      const invalidEmail = 'userexample.com';

      const email = new Email(invalidEmail);

      expect(email.value).toBe(invalidEmail);
      expect(email.notification.hasErrors()).toBeTruthy();
      expect(email.notification.toJSON()).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });

    it('should add error when email is missing domain', () => {
      const invalidEmail = 'user@';

      const email = new Email(invalidEmail);

      expect(email.value).toBe(invalidEmail);
      expect(email.notification.hasErrors()).toBeTruthy();
      expect(email.notification.toJSON()).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });

    it('should add error when email is missing local part', () => {
      const invalidEmail = '@example.com';

      const email = new Email(invalidEmail);

      expect(email.value).toBe(invalidEmail);
      expect(email.notification.hasErrors()).toBeTruthy();
      expect(email.notification.toJSON()).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });

    it('should add error when email is missing top-level domain', () => {
      const invalidEmail = 'user@example';

      const email = new Email(invalidEmail);

      expect(email.value).toBe(invalidEmail);
      expect(email.notification.hasErrors()).toBeTruthy();
      expect(email.notification.toJSON()).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });

    it('should add error when email has multiple @ symbols', () => {
      const invalidEmail = 'user@example@com';

      const email = new Email(invalidEmail);

      expect(email.value).toBe(invalidEmail);
      expect(email.notification.hasErrors()).toBeTruthy();
      expect(email.notification.toJSON()).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });

    it('should add error when email has spaces in local part', () => {
      const invalidEmail = 'user name@example.com';

      const email = new Email(invalidEmail);

      expect(email.value).toBe('user name@example.com');
      expect(email.notification.hasErrors()).toBeTruthy();
      expect(email.notification.toJSON()).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });

    it('should add error when email has spaces in domain', () => {
      const invalidEmail = 'user@example .com';

      const email = new Email(invalidEmail);

      expect(email.value).toBe('user@example .com');
      expect(email.notification.hasErrors()).toBeTruthy();
      expect(email.notification.toJSON()).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });
  });

  describe('Email normalization', () => {
    it('should normalize email to lowercase', () => {
      const emailWithUpperCase = 'USER@EXAMPLE.COM';

      const email = new Email(emailWithUpperCase);

      expect(email.value).toBe('user@example.com');
      expect(email.notification.hasErrors()).toBeFalsy();
    });

    it('should trim whitespace from email', () => {
      const emailWithWhitespace = '  user@example.com  ';

      const email = new Email(emailWithWhitespace);

      expect(email.value).toBe('user@example.com');
      expect(email.notification.hasErrors()).toBeFalsy();
    });

    it('should normalize email with both uppercase and whitespace', () => {
      const emailWithBoth = '  USER@EXAMPLE.COM  ';

      const email = new Email(emailWithBoth);

      expect(email.value).toBe('user@example.com');
      expect(email.notification.hasErrors()).toBeFalsy();
    });

    it('should normalize email with mixed case', () => {
      const emailWithMixedCase = 'UsEr@ExAmPlE.CoM';

      const email = new Email(emailWithMixedCase);

      expect(email.value).toBe('user@example.com');
      expect(email.notification.hasErrors()).toBeFalsy();
    });
  });

  describe('equals method', () => {
    it('should return true when emails are equal', () => {
      const validEmail = 'user@example.com';

      const email1 = new Email(validEmail);
      const email2 = new Email(validEmail);

      expect(email1.equals(email2)).toBeTruthy();
    });

    it('should return true when emails are equal after normalization', () => {
      const email1 = new Email('USER@EXAMPLE.COM');
      const email2 = new Email('user@example.com');

      expect(email1.equals(email2)).toBeTruthy();
    });

    it('should return false when emails are different', () => {
      const email1 = new Email('user1@example.com');
      const email2 = new Email('user2@example.com');

      expect(email1.equals(email2)).toBeFalsy();
    });

    it('should return false when compared with null', () => {
      const email = new Email('user@example.com');

      expect(email.equals(null as any)).toBeFalsy();
    });

    it('should return false when compared with undefined', () => {
      const email = new Email('user@example.com');

      expect(email.equals(undefined as any)).toBeFalsy();
    });

    it('should return true when compared with itself', () => {
      const email = new Email('user@example.com');

      expect(email.equals(email)).toBeTruthy();
    });
  });

  describe('Properties', () => {
    it('should store the value correctly', () => {
      const validEmail = 'user@example.com';

      const email = new Email(validEmail);

      expect(email.value).toBe(validEmail);
    });

    it('should have a Notification instance', () => {
      const email = new Email('user@example.com');

      expect(email.notification).toBeDefined();
      expect(email.notification.hasErrors).toBeDefined();
      expect(typeof email.notification.hasErrors).toBe('function');
    });
  });
});

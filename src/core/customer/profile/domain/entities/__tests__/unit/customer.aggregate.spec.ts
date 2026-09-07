import { CustomerErrorCode } from '@/core/customer/profile/domain/errors/code/customer-error-code';
import {
  CustomerDataBuilder,
  validCpf,
} from '@/core/customer/profile/domain/testing/helpers/customer-data-builder';
import {
  resetPasswordTokenExpiresTimeInMs,
  verifyEmailTokenExpiresTimeInMs,
} from '@/core/customer/profile/domain/entities/customer.aggregate';

describe('Customer aggregate unit tests', () => {
  describe('setCpf', () => {
    it('should define the CPF when the customer does not have one yet', () => {
      const customer = CustomerDataBuilder({ cpf: null });

      customer.setCpf(validCpf);

      expect(customer.hasErrors()).toBe(false);
      expect(customer.cpf?.value).toBe(validCpf);
    });

    it('should not allow changing the CPF once it has already been defined', () => {
      const customer = CustomerDataBuilder({ cpf: null });
      customer.setCpf(validCpf);

      const otherCpf = '11144477735';
      customer.setCpf(otherCpf);

      expect(customer.hasErrors()).toBe(true);
      expect(customer.cpf?.value).toBe(validCpf);
      expect(customer.notification.toJSON()).toEqual(
        expect.arrayContaining([
          { cpf: [CustomerErrorCode.CPF_ALREADY_DEFINED] },
        ]),
      );
    });
  });

  describe('confirmPasswordReset', () => {
    it('should clear the token when it matches and was requested within the expiry window', () => {
      const customer = CustomerDataBuilder({
        resetPasswordToken: 'valid-token',
        resetPasswordTokenCreatedAt: new Date(),
      });

      customer.confirmPasswordReset('valid-token');

      expect(customer.hasErrors()).toBe(false);
      expect(customer.resetPasswordToken).toBeNull();
      expect(customer.resetPasswordTokenCreatedAt).toBeNull();
    });

    it('should reject a matching token once the expiry window has passed', () => {
      const expiredCreatedAt = new Date(
        Date.now() - resetPasswordTokenExpiresTimeInMs - 1_000,
      );
      const customer = CustomerDataBuilder({
        resetPasswordToken: 'valid-token',
        resetPasswordTokenCreatedAt: expiredCreatedAt,
      });

      customer.confirmPasswordReset('valid-token');

      expect(customer.hasErrors()).toBe(true);
      expect(customer.notification.toJSON()).toEqual(
        expect.arrayContaining([
          CustomerErrorCode.RESET_PASSWORD_TOKEN_INVALID_OR_EXPIRED,
        ]),
      );
      expect(customer.resetPasswordToken).toBe('valid-token');
    });

    it('should reject a token that does not match, even inside the expiry window', () => {
      const customer = CustomerDataBuilder({
        resetPasswordToken: 'valid-token',
        resetPasswordTokenCreatedAt: new Date(),
      });

      customer.confirmPasswordReset('other-token');

      expect(customer.hasErrors()).toBe(true);
      expect(customer.resetPasswordToken).toBe('valid-token');
    });

    it('should reject when no reset was ever requested', () => {
      const customer = CustomerDataBuilder({
        resetPasswordToken: null,
        resetPasswordTokenCreatedAt: null,
      });

      customer.confirmPasswordReset('any-token');

      expect(customer.hasErrors()).toBe(true);
    });
  });

  describe('confirmEmailVerification', () => {
    it('should mark the email as verified and clear the token when it matches within the expiry window', () => {
      const customer = CustomerDataBuilder({
        emailVerified: null,
        verifyEmailToken: 'valid-token',
        verifyEmailTokenCreatedAt: new Date(),
      });

      customer.confirmEmailVerification('valid-token');

      expect(customer.hasErrors()).toBe(false);
      expect(customer.emailVerified).not.toBeNull();
      expect(customer.verifyEmailToken).toBeNull();
      expect(customer.verifyEmailTokenCreatedAt).toBeNull();
    });

    it('should reject a matching token once the expiry window has passed', () => {
      const expiredCreatedAt = new Date(
        Date.now() - verifyEmailTokenExpiresTimeInMs - 1_000,
      );
      const customer = CustomerDataBuilder({
        emailVerified: null,
        verifyEmailToken: 'valid-token',
        verifyEmailTokenCreatedAt: expiredCreatedAt,
      });

      customer.confirmEmailVerification('valid-token');

      expect(customer.hasErrors()).toBe(true);
      expect(customer.notification.toJSON()).toEqual(
        expect.arrayContaining([
          CustomerErrorCode.EMAIL_VERIFICATION_TOKEN_INVALID_OR_EXPIRED,
        ]),
      );
      expect(customer.emailVerified).toBeNull();
    });

    it('should reject a token that does not match, even inside the expiry window', () => {
      const customer = CustomerDataBuilder({
        emailVerified: null,
        verifyEmailToken: 'valid-token',
        verifyEmailTokenCreatedAt: new Date(),
      });

      customer.confirmEmailVerification('other-token');

      expect(customer.hasErrors()).toBe(true);
      expect(customer.emailVerified).toBeNull();
      expect(customer.verifyEmailToken).toBe('valid-token');
    });

    it('should reject when no verification was ever requested', () => {
      const customer = CustomerDataBuilder({
        emailVerified: null,
        verifyEmailToken: null,
        verifyEmailTokenCreatedAt: null,
      });

      customer.confirmEmailVerification('any-token');

      expect(customer.hasErrors()).toBe(true);
    });
  });
});

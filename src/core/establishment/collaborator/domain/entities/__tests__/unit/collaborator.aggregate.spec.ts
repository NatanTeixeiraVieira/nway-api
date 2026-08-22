import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import {
  resetPasswordTokenExpiresTimeInMs,
  verifyEmailCodeExpiresTimeInMs,
  verifyEmailCodeMaxAttempts,
  verifyEmailCodeResendCooldownInMs,
} from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';

describe('Collaborator aggregate unit tests', () => {
  describe('checkEmail', () => {
    it('should confirm the email when the code matches and was requested within the expiry window', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: '123456',
        verifyEmailCodeCreatedAt: new Date(),
        emailVerified: null,
      });

      collaborator.checkEmail('123456');

      expect(collaborator.hasErrors()).toBe(false);
      expect(collaborator.emailVerified).not.toBeNull();
      expect(collaborator.verifyEmailCode).toBeNull();
      expect(collaborator.verifyEmailCodeCreatedAt).toBeNull();
    });

    it('should reject a matching code once the expiry window has passed', () => {
      const expiredCreatedAt = new Date(
        Date.now() - verifyEmailCodeExpiresTimeInMs - 1_000,
      );
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: '123456',
        verifyEmailCodeCreatedAt: expiredCreatedAt,
        emailVerified: null,
      });

      collaborator.checkEmail('123456');

      expect(collaborator.hasErrors()).toBe(true);
      expect(collaborator.notification.toJSON()).toEqual(
        expect.arrayContaining([
          {
            verifyEmailCode: [CollaboratorErrorCode.INVALID_VERIFY_EMAIL_CODE],
          },
        ]),
      );
      expect(collaborator.emailVerified).toBeNull();
    });

    it('should reject a code that does not match, even inside the expiry window', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: '123456',
        verifyEmailCodeCreatedAt: new Date(),
        emailVerified: null,
      });

      collaborator.checkEmail('000000');

      expect(collaborator.hasErrors()).toBe(true);
      expect(collaborator.emailVerified).toBeNull();
    });

    it('should reject when no verification was ever requested', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: null,
        verifyEmailCodeCreatedAt: null,
        emailVerified: null,
      });

      collaborator.checkEmail('123456');

      expect(collaborator.hasErrors()).toBe(true);
      expect(collaborator.emailVerified).toBeNull();
    });

    it('should accept a code requested right at the boundary of the expiry window', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: '123456',
        verifyEmailCodeCreatedAt: new Date(
          Date.now() - verifyEmailCodeExpiresTimeInMs + 5_000,
        ),
        emailVerified: null,
      });

      collaborator.checkEmail('123456');

      expect(collaborator.hasErrors()).toBe(false);
      expect(collaborator.emailVerified).not.toBeNull();
    });
  });

  describe('verify-email code attempt limit', () => {
    it('should burn the code once the attempt limit is reached, so it cannot be guessed further', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: '123456',
        verifyEmailCodeCreatedAt: new Date(),
        verifyEmailCodeAttempts: verifyEmailCodeMaxAttempts - 1,
        emailVerified: null,
      });

      collaborator.checkEmail('000000');

      expect(collaborator.verifyEmailCodeAttempts).toBe(
        verifyEmailCodeMaxAttempts,
      );
      expect(collaborator.verifyEmailCode).toBeNull();
      expect(collaborator.verifyEmailCodeCreatedAt).toBeNull();
      expect(collaborator.emailVerified).toBeNull();
      expect(collaborator.notification.toJSON()).toContainEqual({
        verifyEmailCode: [
          CollaboratorErrorCode.VERIFY_EMAIL_CODE_ATTEMPTS_EXCEEDED,
        ],
      });
    });

    it('should keep the code usable while attempts remain', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: '123456',
        verifyEmailCodeCreatedAt: new Date(),
        verifyEmailCodeAttempts: 0,
        emailVerified: null,
      });

      collaborator.checkEmail('000000');

      expect(collaborator.verifyEmailCodeAttempts).toBe(1);
      expect(collaborator.verifyEmailCode).toBe('123456');
    });

    it('should reset the counter when the correct code is finally supplied', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: '123456',
        verifyEmailCodeCreatedAt: new Date(),
        verifyEmailCodeAttempts: verifyEmailCodeMaxAttempts - 2,
        emailVerified: null,
      });

      collaborator.checkEmail('123456');

      expect(collaborator.hasErrors()).toBe(false);
      expect(collaborator.verifyEmailCodeAttempts).toBe(0);
      expect(collaborator.emailVerified).not.toBeNull();
    });
  });

  describe('resendVerifyEmailCode', () => {
    it('should reject a resend while the cooldown since the last code is still active', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: '123456',
        verifyEmailCodeCreatedAt: new Date(),
        verifyEmailCodeAttempts: 3,
        emailVerified: null,
      });

      collaborator.resendVerifyEmailCode('654321');

      expect(collaborator.hasErrors()).toBe(true);
      expect(collaborator.notification.toJSON()).toContainEqual({
        verifyEmailCode: [
          CollaboratorErrorCode.RESEND_VERIFY_EMAIL_CODE_COOLDOWN,
        ],
      });
      expect(collaborator.verifyEmailCode).toBe('123456');
      expect(collaborator.verifyEmailCodeAttempts).toBe(3);
    });

    it('should issue a new code and reset attempts once the cooldown has elapsed', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: '123456',
        verifyEmailCodeCreatedAt: new Date(
          Date.now() - verifyEmailCodeResendCooldownInMs - 1_000,
        ),
        verifyEmailCodeAttempts: 4,
        emailVerified: null,
      });

      collaborator.resendVerifyEmailCode('654321');

      expect(collaborator.hasErrors()).toBe(false);
      expect(collaborator.verifyEmailCode).toBe('654321');
      expect(collaborator.verifyEmailCodeAttempts).toBe(0);
      expect(collaborator.verifyEmailCodeCreatedAt).not.toBeNull();
    });

    it('should issue a new code when no code was ever sent, regardless of cooldown', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: null,
        verifyEmailCodeCreatedAt: null,
        verifyEmailCodeAttempts: 0,
        emailVerified: null,
      });

      collaborator.resendVerifyEmailCode('654321');

      expect(collaborator.hasErrors()).toBe(false);
      expect(collaborator.verifyEmailCode).toBe('654321');
    });

    it('should reject a resend once the email is already verified', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCode: null,
        verifyEmailCodeCreatedAt: null,
        emailVerified: new Date(),
      });

      collaborator.resendVerifyEmailCode('654321');

      expect(collaborator.hasErrors()).toBe(true);
      expect(collaborator.notification.toJSON()).toContainEqual({
        emailVerified: [CollaboratorErrorCode.EMAIL_ALREADY_VERIFIED],
      });
      expect(collaborator.verifyEmailCode).toBeNull();
    });
  });

  describe('confirmPasswordReset', () => {
    it('should clear the token when it matches and was requested within the expiry window', () => {
      const collaborator = CollaboratorDataBuilder({
        resetPasswordToken: 'valid-token',
        resetPasswordTokenCreatedAt: new Date(),
      });

      collaborator.confirmPasswordReset('valid-token');

      expect(collaborator.hasErrors()).toBe(false);
      expect(collaborator.resetPasswordToken).toBeNull();
      expect(collaborator.resetPasswordTokenCreatedAt).toBeNull();
    });

    it('should reject a matching token once the expiry window has passed', () => {
      const expiredCreatedAt = new Date(
        Date.now() - resetPasswordTokenExpiresTimeInMs - 1_000,
      );
      const collaborator = CollaboratorDataBuilder({
        resetPasswordToken: 'valid-token',
        resetPasswordTokenCreatedAt: expiredCreatedAt,
      });

      collaborator.confirmPasswordReset('valid-token');

      expect(collaborator.hasErrors()).toBe(true);
      expect(collaborator.notification.toJSON()).toEqual(
        expect.arrayContaining([
          CollaboratorErrorCode.RESET_PASSWORD_TOKEN_INVALID_OR_EXPIRED,
        ]),
      );
      expect(collaborator.resetPasswordToken).toBe('valid-token');
    });

    it('should reject a token that does not match, even inside the expiry window', () => {
      const collaborator = CollaboratorDataBuilder({
        resetPasswordToken: 'valid-token',
        resetPasswordTokenCreatedAt: new Date(),
      });

      collaborator.confirmPasswordReset('other-token');

      expect(collaborator.hasErrors()).toBe(true);
      expect(collaborator.resetPasswordToken).toBe('valid-token');
    });

    it('should reject when no reset was ever requested', () => {
      const collaborator = CollaboratorDataBuilder({
        resetPasswordToken: null,
        resetPasswordTokenCreatedAt: null,
      });

      collaborator.confirmPasswordReset('any-token');

      expect(collaborator.hasErrors()).toBe(true);
    });
  });
});

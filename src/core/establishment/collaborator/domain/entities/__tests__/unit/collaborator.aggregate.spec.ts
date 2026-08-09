import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import { verifyEmailCodeExpiresTimeInMs } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';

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
});

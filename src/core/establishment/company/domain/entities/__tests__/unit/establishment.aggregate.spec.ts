import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { Email } from '@/shared/domain/vos/email.vo';

const activeProps = {
  active: true,
  payer: new Payer({ name: 'Payer', email: new Email('payer@nway.com') }),
  nextDueDate: new Date(Date.now() + 30 * 86_400_000),
};

describe('Establishment aggregate unit tests', () => {
  describe('suspend', () => {
    it('should suspend an active, not-yet-suspended establishment', () => {
      const establishment = EstablishmentDataBuilder(activeProps);
      const expiresAt = new Date(Date.now() + 86_400_000);

      establishment.suspend({ expiresAt });

      expect(establishment.hasErrors()).toBe(false);
      expect(establishment.isCurrentlySuspended()).toBe(true);
      expect(establishment.isEnabled()).toBe(false);
      expect(establishment.suspensionExpiresAt).toEqual(expiresAt);
    });

    it('should reject suspending an establishment that is already suspended', () => {
      const establishment = EstablishmentDataBuilder({
        ...activeProps,
        suspendedAt: new Date(),
        suspensionExpiresAt: new Date(Date.now() + 86_400_000),
      });

      establishment.suspend({ expiresAt: new Date(Date.now() + 172_800_000) });

      expect(establishment.hasErrors()).toBe(true);
      expect(establishment.notification.toJSON()).toEqual(
        expect.arrayContaining([EstablishmentErrorCode.ALREADY_SUSPENDED]),
      );
    });

    it('should reject suspending an inactive (self-deactivated) establishment', () => {
      const establishment = EstablishmentDataBuilder({ active: false });

      establishment.suspend({ expiresAt: new Date(Date.now() + 86_400_000) });

      expect(establishment.hasErrors()).toBe(true);
      expect(establishment.notification.toJSON()).toEqual(
        expect.arrayContaining([EstablishmentErrorCode.ESTABLISHMENT_INACTIVE]),
      );
    });
  });

  describe('removeSuspension', () => {
    it('should remove an active suspension', () => {
      const establishment = EstablishmentDataBuilder({
        ...activeProps,
        suspendedAt: new Date(),
        suspensionExpiresAt: new Date(Date.now() + 86_400_000),
      });

      establishment.removeSuspension();

      expect(establishment.hasErrors()).toBe(false);
      expect(establishment.isCurrentlySuspended()).toBe(false);
      expect(establishment.isEnabled()).toBe(true);
    });

    it('should reject removing a suspension when there is none active', () => {
      const establishment = EstablishmentDataBuilder(activeProps);

      establishment.removeSuspension();

      expect(establishment.hasErrors()).toBe(true);
      expect(establishment.notification.toJSON()).toEqual(
        expect.arrayContaining([EstablishmentErrorCode.NOT_SUSPENDED]),
      );
    });
  });

  describe('isCurrentlySuspended / isEnabled', () => {
    it('should consider a suspension whose expiresAt has already passed as no longer active, even before the reactivation job runs', () => {
      const establishment = EstablishmentDataBuilder({
        ...activeProps,
        suspendedAt: new Date(Date.now() - 172_800_000),
        suspensionExpiresAt: new Date(Date.now() - 86_400_000),
      });

      expect(establishment.isCurrentlySuspended()).toBe(false);
      expect(establishment.isEnabled()).toBe(true);
    });
  });

  describe('deactivatePermanently', () => {
    it('should permanently deactivate an establishment', () => {
      const establishment = EstablishmentDataBuilder(activeProps);

      establishment.deactivatePermanently();

      expect(establishment.hasErrors()).toBe(false);
      expect(establishment.isCurrentlyDeactivated()).toBe(true);
      expect(establishment.isEnabled()).toBe(false);
    });

    it('should reject deactivating an establishment that is already deactivated', () => {
      const establishment = EstablishmentDataBuilder({
        ...activeProps,
        deactivatedAt: new Date(),
      });

      establishment.deactivatePermanently();

      expect(establishment.hasErrors()).toBe(true);
      expect(establishment.notification.toJSON()).toEqual(
        expect.arrayContaining([EstablishmentErrorCode.ALREADY_DEACTIVATED]),
      );
    });
  });

  describe('suspend on a deactivated establishment', () => {
    it('should reject suspending an establishment that is deactivated', () => {
      const establishment = EstablishmentDataBuilder({
        ...activeProps,
        deactivatedAt: new Date(),
      });

      establishment.suspend({ expiresAt: new Date(Date.now() + 86_400_000) });

      expect(establishment.hasErrors()).toBe(true);
      expect(establishment.notification.toJSON()).toEqual(
        expect.arrayContaining([EstablishmentErrorCode.ALREADY_DEACTIVATED]),
      );
    });
  });

  describe('startReactivationProcess', () => {
    it('should reject starting reactivation for an establishment that is not deactivated', () => {
      const establishment = EstablishmentDataBuilder(activeProps);

      establishment.startReactivationProcess('token-123');

      expect(establishment.hasErrors()).toBe(true);
      expect(establishment.notification.toJSON()).toEqual(
        expect.arrayContaining([EstablishmentErrorCode.NOT_DEACTIVATED]),
      );
    });

    it('should mark the establishment as reactivation_pending', () => {
      const establishment = EstablishmentDataBuilder({
        ...activeProps,
        deactivatedAt: new Date(),
      });

      establishment.startReactivationProcess('token-123');

      expect(establishment.hasErrors()).toBe(false);
      expect(establishment.isReactivationPending()).toBe(true);
      expect(establishment.reactivationToken).toBe('token-123');
    });
  });

  describe('confirmReactivation', () => {
    it('should invalidate the token on a matching, unexpired confirmation', () => {
      const establishment = EstablishmentDataBuilder({
        ...activeProps,
        deactivatedAt: new Date(),
        reactivationRequestedAt: new Date(),
        reactivationToken: 'valid-token',
        reactivationTokenCreatedAt: new Date(),
      });

      establishment.confirmReactivation('valid-token');

      expect(establishment.hasErrors()).toBe(false);
      expect(establishment.reactivationToken).toBeNull();
      expect(establishment.reactivationTokenCreatedAt).toBeNull();
      // Still deactivated/pending until completeReactivation() is called
      // with a successful billing outcome.
      expect(establishment.isCurrentlyDeactivated()).toBe(true);
    });

    it('should reject an expired token and leave the establishment state untouched', () => {
      const establishment = EstablishmentDataBuilder({
        ...activeProps,
        deactivatedAt: new Date(),
        reactivationRequestedAt: new Date(),
        reactivationToken: 'expired-token',
        reactivationTokenCreatedAt: new Date(Date.now() - 8 * 86_400_000),
      });

      establishment.confirmReactivation('expired-token');

      expect(establishment.hasErrors()).toBe(true);
      expect(establishment.notification.toJSON()).toEqual(
        expect.arrayContaining([
          EstablishmentErrorCode.REACTIVATION_TOKEN_INVALID_OR_EXPIRED,
        ]),
      );
      expect(establishment.reactivationToken).toBe('expired-token');
    });

    it('should reject reusing a token that was already consumed', () => {
      const establishment = EstablishmentDataBuilder({
        ...activeProps,
        deactivatedAt: new Date(),
        reactivationRequestedAt: new Date(),
        reactivationToken: 'valid-token',
        reactivationTokenCreatedAt: new Date(),
      });

      establishment.confirmReactivation('valid-token');
      establishment.confirmReactivation('valid-token');

      expect(establishment.hasErrors()).toBe(true);
      expect(establishment.notification.toJSON()).toEqual(
        expect.arrayContaining([
          EstablishmentErrorCode.REACTIVATION_TOKEN_INVALID_OR_EXPIRED,
        ]),
      );
    });
  });

  describe('completeReactivation', () => {
    it('should clear the deactivation state and re-enable the establishment', () => {
      const establishment = EstablishmentDataBuilder({
        ...activeProps,
        deactivatedAt: new Date(),
        reactivationRequestedAt: new Date(),
      });

      establishment.completeReactivation({
        subscriptionId: 'sub_123',
        nextDueDate: new Date(Date.now() + 30 * 86_400_000),
      });

      expect(establishment.isCurrentlyDeactivated()).toBe(false);
      expect(establishment.isReactivationPending()).toBe(false);
      expect(establishment.isEnabled()).toBe(true);
      expect(establishment.subscriptionId).toBe('sub_123');
    });
  });
});

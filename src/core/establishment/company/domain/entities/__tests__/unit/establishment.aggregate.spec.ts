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
});

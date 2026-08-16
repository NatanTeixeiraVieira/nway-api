import { CompleteEstablishmentReactivationService } from '@/core/establishment/company/application/services/complete-establishment-reactivation.service';
import { ConfirmEstablishmentReactivationUseCase } from '@/core/establishment/company/application/usecases/confirm-reactivation/confirm-establishment-reactivation.usecase';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { MailService } from '@/shared/application/services/mail.service';
import { PaymentService } from '@/shared/application/services/payment.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

describe('ConfirmEstablishmentReactivationUseCase unit tests', () => {
  let sut: ConfirmEstablishmentReactivationUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let establishmentRepository: jest.Mocked<EstablishmentRepository>;
  let completeEstablishmentReactivationService: jest.Mocked<CompleteEstablishmentReactivationService>;
  let findEstablishmentAdminEmailService: jest.Mocked<FindEstablishmentAdminEmailService>;
  let paymentService: jest.Mocked<PaymentService>;
  let mailService: jest.Mocked<MailService>;
  let envConfigService: jest.Mocked<EnvConfigService>;

  const pendingEstablishmentProps = {
    active: true,
    payer: new Payer({ name: 'Payer', email: new Email('payer@nway.com') }),
    nextDueDate: new Date(Date.now() + 30 * 86_400_000),
    subscriptionId: 'sub_old',
    stripeCustomerId: 'cus_123',
    deactivatedAt: new Date(),
    reactivationRequestedAt: new Date(),
    reactivationToken: 'valid-token',
    reactivationTokenCreatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    establishmentRepository = {
      findById: jest.fn().mockResolvedValue(
        EstablishmentDataBuilder({
          id: Id.ensure().value,
          ...pendingEstablishmentProps,
        }),
      ),
      update: jest.fn(),
      tryConsumeReactivationToken: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<EstablishmentRepository>;

    completeEstablishmentReactivationService = {
      complete: jest.fn(),
    } as unknown as jest.Mocked<CompleteEstablishmentReactivationService>;

    findEstablishmentAdminEmailService = {
      find: jest.fn().mockResolvedValue('admin@establishment.com'),
    } as unknown as jest.Mocked<FindEstablishmentAdminEmailService>;

    paymentService = {
      createSubscriptionForCustomer: jest.fn().mockResolvedValue({
        subscriptionId: 'sub_new',
        nextDueDate: new Date(Date.now() + 30 * 86_400_000),
      }),
      createPaymentUpdateCheckoutSession: jest
        .fn()
        .mockResolvedValue({ url: 'https://checkout.stripe.com/session' }),
      findCustomerIdFromSubscription: jest.fn(),
    } as unknown as jest.Mocked<PaymentService>;

    mailService = {
      sendMail: jest.fn(),
    } as unknown as jest.Mocked<MailService>;

    envConfigService = {
      getPlanId: jest.fn().mockReturnValue('plan_123'),
      getOrigin: jest.fn().mockReturnValue('https://nway.com'),
    } as unknown as jest.Mocked<EnvConfigService>;

    sut = new ConfirmEstablishmentReactivationUseCase(
      uow,
      establishmentRepository,
      completeEstablishmentReactivationService,
      findEstablishmentAdminEmailService,
      paymentService,
      mailService,
      envConfigService,
    );
  });

  it('should activate the establishment immediately when the automatic charge succeeds', async () => {
    const result = await sut.execute({
      establishmentId: Id.ensure().value,
      token: 'valid-token',
    });

    expect(result).toEqual({ status: 'active' });
    expect(
      completeEstablishmentReactivationService.complete,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        subscriptionId: 'sub_new',
      }),
    );
    expect(
      paymentService.createPaymentUpdateCheckoutSession,
    ).not.toHaveBeenCalled();
  });

  it('should keep the establishment in reactivation_pending and return a payment-update URL when the automatic charge fails', async () => {
    paymentService.createSubscriptionForCustomer.mockResolvedValueOnce({
      requiresAction: true,
    });

    const result = await sut.execute({
      establishmentId: Id.ensure().value,
      token: 'valid-token',
    });

    expect(result).toEqual({
      status: 'payment_required',
      paymentUpdateUrl: 'https://checkout.stripe.com/session',
    });
    expect(
      completeEstablishmentReactivationService.complete,
    ).not.toHaveBeenCalled();
    expect(
      paymentService.createPaymentUpdateCheckoutSession,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        customerId: 'cus_123',
        metadata: expect.objectContaining({ purpose: 'reactivation' }),
      }),
    );
  });

  it('should reject an expired token without consuming it or contacting Stripe', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({
        id: Id.ensure().value,
        ...pendingEstablishmentProps,
        reactivationTokenCreatedAt: new Date(Date.now() - 8 * 86_400_000),
      }),
    );

    await expect(
      sut.execute({ establishmentId: Id.ensure().value, token: 'valid-token' }),
    ).rejects.toThrow(EntityValidationError);

    expect(
      establishmentRepository.tryConsumeReactivationToken,
    ).not.toHaveBeenCalled();
    expect(paymentService.createSubscriptionForCustomer).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when the token was already consumed by a concurrent/prior request', async () => {
    establishmentRepository.tryConsumeReactivationToken.mockResolvedValueOnce(
      false,
    );

    await expect(
      sut.execute({ establishmentId: Id.ensure().value, token: 'valid-token' }),
    ).rejects.toThrow(
      new ConflictError(
        EstablishmentErrorCode.REACTIVATION_TOKEN_INVALID_OR_EXPIRED,
      ),
    );

    expect(paymentService.createSubscriptionForCustomer).not.toHaveBeenCalled();
  });
});

import { BillingErrorCodeApp } from '@/core/billing/application/errors/code/billing-error-code-app';
import { InitEstablishmentRegisterCheckoutUseCase } from '@/core/billing/application/usecases/init-establishment-register-checkout/init-establishment-register-checkout.usecase';
import { BillingRepository } from '@/core/billing/domain/repositories/billing.repository';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { InternalServerError } from '@/shared/application/errors/internal-server-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { PaymentService } from '@/shared/application/services/payment.service';
import { Id } from '@/shared/domain/vos/id.vo';

describe('InitEstablishmentRegisterCheckoutUseCase unit tests', () => {
  let sut: InitEstablishmentRegisterCheckoutUseCase;
  let paymentService: jest.Mocked<PaymentService>;
  let envConfigService: jest.Mocked<EnvConfigService>;
  let billingRepository: jest.Mocked<BillingRepository>;

  const establishmentId = Id.ensure().value;

  beforeEach(() => {
    jest.clearAllMocks();

    paymentService = {
      createSubscription: jest.fn(),
      cancelSubscription: jest.fn(),
      event: jest.fn(),
    } as unknown as jest.Mocked<PaymentService>;

    envConfigService = {
      getPlanId: jest.fn().mockReturnValue('plan_123'),
      getOrigin: jest.fn().mockReturnValue('https://app.nway.com'),
    } as unknown as jest.Mocked<EnvConfigService>;

    billingRepository = {
      establishmentEmailVerifiedById: jest.fn(),
    } as unknown as jest.Mocked<BillingRepository>;

    sut = new InitEstablishmentRegisterCheckoutUseCase(
      paymentService,
      envConfigService,
      billingRepository,
    );
  });

  it('should block checkout when the establishment email is not verified yet', async () => {
    billingRepository.establishmentEmailVerifiedById.mockResolvedValueOnce(
      false,
    );

    await expect(sut.execute({ establishmentId })).rejects.toThrow(
      new NotFoundError(BillingErrorCodeApp.ESTABLISHMENT_NOT_FOUND),
    );

    expect(paymentService.createSubscription).not.toHaveBeenCalled();
  });

  it('should throw InternalServerError when the payment provider does not return a checkout url', async () => {
    billingRepository.establishmentEmailVerifiedById.mockResolvedValueOnce(
      true,
    );
    paymentService.createSubscription.mockResolvedValueOnce({
      url: null,
    });

    await expect(sut.execute({ establishmentId })).rejects.toThrow(
      InternalServerError,
    );
  });

  it('should create the checkout subscription once the email is verified', async () => {
    billingRepository.establishmentEmailVerifiedById.mockResolvedValueOnce(
      true,
    );
    paymentService.createSubscription.mockResolvedValueOnce({
      url: 'https://checkout.example.com/session',
    });

    const result = await sut.execute({ establishmentId });

    expect(paymentService.createSubscription).toHaveBeenCalledWith({
      id: establishmentId,
      planId: 'plan_123',
      successUrl: 'https://app.nway.com/br/establishment/login',
    });
    expect(result).toEqual({ url: 'https://checkout.example.com/session' });
  });
});

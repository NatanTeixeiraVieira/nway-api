import { InitEstablishmentRegisterCheckoutUseCase } from '@/core/billing/application/usecases/init-establishment-register-checkout/init-establishment-register-checkout.usecase';
import { BillingRepository } from '@/core/billing/domain/repositories/billing.repository';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { InternalServerError } from '@/shared/application/errors/internal-server-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { PaymentService } from '@/shared/application/services/payment.service';
import { Id } from '@/shared/domain/vos/id.vo';

describe('InitEstablishmentRegisterCheckoutUseCase', () => {
  let sut: InitEstablishmentRegisterCheckoutUseCase;
  let mockPaymentService: jest.Mocked<PaymentService>;
  let mockEnvConfigService: jest.Mocked<EnvConfigService>;
  let mockBillingRepository: jest.Mocked<BillingRepository>;
  const establishmentId = Id.ensure().value;
  const planId = Id.ensure().value;

  beforeEach(() => {
    jest.clearAllMocks();

    mockPaymentService = {
      createSubscription: jest.fn(),
    } as unknown as jest.Mocked<PaymentService>;

    mockEnvConfigService = {
      getPlanId: jest.fn(),
      getOrigin: jest.fn(),
    } as unknown as jest.Mocked<EnvConfigService>;

    mockBillingRepository = {
      establishmentActiveById: jest.fn(),
    } as unknown as jest.Mocked<BillingRepository>;

    sut = new InitEstablishmentRegisterCheckoutUseCase(
      mockPaymentService,
      mockEnvConfigService,
      mockBillingRepository,
    );
  });

  it('should create checkout url when establishment is active', async () => {
    const origin = 'https://example.com';
    const checkoutUrl = 'https://checkout.example.com';

    mockBillingRepository.establishmentEmailVerifiedById.mockResolvedValue(
      true,
    );
    mockEnvConfigService.getPlanId.mockReturnValue(planId);
    mockEnvConfigService.getOrigin.mockReturnValue(origin);
    mockPaymentService.createSubscription.mockResolvedValue({
      url: checkoutUrl,
    });

    const result = await sut.execute({ establishmentId });

    expect(result).toEqual({ url: checkoutUrl });
    expect(
      mockBillingRepository.establishmentEmailVerifiedById,
    ).toHaveBeenCalledWith(Id.ensure(establishmentId));
    expect(
      mockBillingRepository.establishmentEmailVerifiedById,
    ).toHaveBeenCalledTimes(1);
    expect(mockEnvConfigService.getPlanId).toHaveBeenCalledTimes(1);
    expect(mockEnvConfigService.getOrigin).toHaveBeenCalledTimes(1);
    expect(mockPaymentService.createSubscription).toHaveBeenCalledWith({
      id: establishmentId,
      planId,
      successUrl: `${origin}/br/establishment/login`,
    });
    expect(mockPaymentService.createSubscription).toHaveBeenCalledTimes(1);
  });

  it('should throw NotFoundError when establishment is not active', async () => {
    mockBillingRepository.establishmentEmailVerifiedById.mockResolvedValue(
      false,
    );

    await expect(sut.execute({ establishmentId })).rejects.toThrow(
      NotFoundError,
    );
    expect(
      mockBillingRepository.establishmentEmailVerifiedById,
    ).toHaveBeenCalledWith(Id.ensure(establishmentId));
    expect(
      mockBillingRepository.establishmentEmailVerifiedById,
    ).toHaveBeenCalledTimes(1);
    expect(mockEnvConfigService.getPlanId).not.toHaveBeenCalled();
    expect(mockEnvConfigService.getOrigin).not.toHaveBeenCalled();
    expect(mockPaymentService.createSubscription).not.toHaveBeenCalled();
  });

  it('should throw InternalServerError when payment service does not return url', async () => {
    const origin = 'https://example.com';

    mockBillingRepository.establishmentEmailVerifiedById.mockResolvedValue(
      true,
    );
    mockEnvConfigService.getPlanId.mockReturnValue(planId);
    mockEnvConfigService.getOrigin.mockReturnValue(origin);
    mockPaymentService.createSubscription.mockResolvedValue({
      url: undefined as any,
    });

    await expect(sut.execute({ establishmentId })).rejects.toThrow(
      InternalServerError,
    );
    expect(
      mockBillingRepository.establishmentEmailVerifiedById,
    ).toHaveBeenCalledWith(Id.ensure(establishmentId));
    expect(
      mockBillingRepository.establishmentEmailVerifiedById,
    ).toHaveBeenCalledTimes(1);
    expect(mockEnvConfigService.getPlanId).toHaveBeenCalledTimes(1);
    expect(mockEnvConfigService.getOrigin).toHaveBeenCalledTimes(1);
    expect(mockPaymentService.createSubscription).toHaveBeenCalledWith({
      id: establishmentId,
      planId,
      successUrl: `${origin}/br/establishment/login`,
    });
    expect(mockPaymentService.createSubscription).toHaveBeenCalledTimes(1);
  });
});

import { EstablishmentErrorCodeApp } from '@/core/billing/application/errors/code/billing-error-code-app';
import { BillingRepository } from '@/core/billing/domain/repositories/billing.repository';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { InternalServerError } from '@/shared/application/errors/internal-server-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { PaymentService } from '@/shared/application/services/payment.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  establishmentId: string;
};

export type InitEstablishmentRegisterCheckoutOutput = {
  url: string;
};

export class InitEstablishmentRegisterCheckoutUseCase implements UseCase<
  Input,
  InitEstablishmentRegisterCheckoutOutput
> {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly envConfigService: EnvConfigService,
    private readonly billingRepository: BillingRepository,
  ) {}

  async execute({
    establishmentId,
  }: Input): Promise<InitEstablishmentRegisterCheckoutOutput> {
    const isEstablishmentActive =
      await this.billingRepository.establishmentEmailVerifiedById(
        Id.ensure(establishmentId),
      );

    if (!isEstablishmentActive) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    const planId = this.envConfigService.getPlanId();

    const response = await this.paymentService.createSubscription({
      id: establishmentId,
      planId,
      successUrl: `${this.envConfigService.getOrigin()}/br/establishment/login`,
    });

    if (!response.url) {
      throw new InternalServerError(`Some Error ocurred with payment`);
    }

    return {
      url: response.url,
    };
  }
}

import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { InternalServerError } from '@/shared/application/errors/internal-server-error';
import { PaymentService } from '@/shared/application/services/payment.service';
import { UseCase } from '@/shared/application/usecases/use-case';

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
  ) {}

  // TODO Validate if establishment is active
  async execute({
    establishmentId,
  }: Input): Promise<InitEstablishmentRegisterCheckoutOutput> {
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

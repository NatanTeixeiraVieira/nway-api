import { InitEstablishmentRegisterCheckoutOutput } from '@/core/billing/application/usecases/init-establishment-register-checkout/init-establishment-register-checkout.usecase';
import { ApiProperty } from '@nestjs/swagger';

export class InitEstablishmentRegisterCheckoutPresenter {
  @ApiProperty({ description: 'Payment URL' })
  url: string;

  constructor(output: InitEstablishmentRegisterCheckoutOutput) {
    this.url = output.url;
  }
}

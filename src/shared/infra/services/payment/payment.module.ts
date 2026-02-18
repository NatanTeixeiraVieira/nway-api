import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { PaymentStripeService } from '@/shared/infra/services/payment/stripe/payment-stripe.service';
import { Module } from '@nestjs/common';

@Module({
  providers: [
    {
      provide: Providers.PAYMENT_SERVICE,
      useFactory: (envConfigService: EnvConfigService) => {
        return new PaymentStripeService(envConfigService);
      },
      inject: [Providers.ENV_CONFIG_SERVICE],
    },
  ],
  exports: [Providers.PAYMENT_SERVICE],
})
export class PaymentModule {}

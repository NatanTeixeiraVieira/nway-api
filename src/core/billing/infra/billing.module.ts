import { EstablishmentPaymentCompletedService } from '@/core/billing/application/services/establishment-payment-completed.service';
import { EstablishmentRegisterWebhookUseCase } from '@/core/billing/application/usecases/finish-establishment-register-checkout/establishment-register-webhook.usecase';
import { InitEstablishmentRegisterCheckoutUseCase } from '@/core/billing/application/usecases/init-establishment-register-checkout/init-establishment-register-checkout.usecase';
import { EstablishmentPaymentCompletedEstablishmentBCService } from '@/core/billing/infra/services/establishment-payment-completed/establishment-bc/establishment-payment-completed-establishment-bc.service';
import { EstablishmentModule } from '@/core/establishment/company/infra/establishment.module';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { PaymentService } from '@/shared/application/services/payment.service';
import { PaymentModule } from '@/shared/infra/services/payment/payment.module';
import { Module } from '@nestjs/common';
import { BillingController } from './controllers/billing.controller';

@Module({
  imports: [PaymentModule, EstablishmentModule],
  controllers: [BillingController],
  providers: [
    EstablishmentPaymentCompletedEstablishmentBCService,
    {
      provide: InitEstablishmentRegisterCheckoutUseCase,
      useFactory: (
        paymentService: PaymentService,
        envConfigService: EnvConfigService,
      ) => {
        return new InitEstablishmentRegisterCheckoutUseCase(
          paymentService,
          envConfigService,
        );
      },
      inject: [Providers.PAYMENT_SERVICE, Providers.ENV_CONFIG_SERVICE],
    },
    {
      provide: EstablishmentRegisterWebhookUseCase,
      useFactory: (
        paymentService: PaymentService,
        establishmentPaymentCompletedService: EstablishmentPaymentCompletedService,
      ) => {
        return new EstablishmentRegisterWebhookUseCase(
          paymentService,
          establishmentPaymentCompletedService,
        );
      },
      inject: [
        Providers.PAYMENT_SERVICE,
        EstablishmentPaymentCompletedEstablishmentBCService,
      ],
    },
  ],
})
export class BillingModule {}

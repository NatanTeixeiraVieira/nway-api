import { BillingProviders } from '@/core/billing/application/constants/providers';
import { EstablishmentPaymentCompletedService } from '@/core/billing/application/services/establishment-payment-completed.service';
import { EstablishmentRegisterWebhookUseCase } from '@/core/billing/application/usecases/finish-establishment-register-checkout/establishment-register-webhook.usecase';
import { InitEstablishmentRegisterCheckoutUseCase } from '@/core/billing/application/usecases/init-establishment-register-checkout/init-establishment-register-checkout.usecase';
import { BillingRepository } from '@/core/billing/domain/repositories/billing.repository';
import { BillingTypeOrmRepository } from '@/core/billing/infra/database/typeorm/repositories/billing-typeorm.repository';
import { EstablishmentPaymentCompletedEstablishmentBCService } from '@/core/billing/infra/services/establishment-payment-completed/establishment-bc/establishment-payment-completed-establishment-bc.service';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { CompleteEstablishmentReactivationService } from '@/core/establishment/company/application/services/complete-establishment-reactivation.service';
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
      provide: BillingProviders.BILLING_REPOSITORY,
      useClass: BillingTypeOrmRepository,
    },
    {
      provide: InitEstablishmentRegisterCheckoutUseCase,
      useFactory: (
        paymentService: PaymentService,
        envConfigService: EnvConfigService,
        billingRepository: BillingRepository,
      ) => {
        return new InitEstablishmentRegisterCheckoutUseCase(
          paymentService,
          envConfigService,
          billingRepository,
        );
      },
      inject: [
        Providers.PAYMENT_SERVICE,
        Providers.ENV_CONFIG_SERVICE,
        BillingProviders.BILLING_REPOSITORY,
      ],
    },
    {
      provide: EstablishmentRegisterWebhookUseCase,
      useFactory: (
        paymentService: PaymentService,
        establishmentPaymentCompletedService: EstablishmentPaymentCompletedService,
        completeEstablishmentReactivationService: CompleteEstablishmentReactivationService,
      ) => {
        return new EstablishmentRegisterWebhookUseCase(
          paymentService,
          establishmentPaymentCompletedService,
          completeEstablishmentReactivationService,
        );
      },
      inject: [
        Providers.PAYMENT_SERVICE,
        EstablishmentPaymentCompletedEstablishmentBCService,
        EstablishmentProviders.COMPLETE_ESTABLISHMENT_REACTIVATION_SERVICE,
      ],
    },
  ],
})
export class BillingModule {}

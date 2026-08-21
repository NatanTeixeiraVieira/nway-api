import { Logger } from '@nestjs/common';
import { EstablishmentPaymentCompletedService } from '@/core/billing/application/services/establishment-payment-completed.service';
import { CompleteEstablishmentReactivationService } from '@/core/establishment/company/application/services/complete-establishment-reactivation.service';
import {
  OnSubscriptionSuccessParams,
  PaymentService,
} from '@/shared/application/services/payment.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  signature: string;
  body: unknown;
};

type Output = void;

type SuccessMetadata = {
  id: string;
  purpose?: 'reactivation';
};

export class EstablishmentRegisterWebhookUseCase implements UseCase<
  Input,
  Output
> {
  private readonly logger = new Logger(
    EstablishmentRegisterWebhookUseCase.name,
  );

  constructor(
    private readonly paymentService: PaymentService,
    private readonly establishmentPaymentCompletedService: EstablishmentPaymentCompletedService,
    private readonly completeEstablishmentReactivationService: CompleteEstablishmentReactivationService,
  ) {}

  async execute({ body, signature }: Input): Promise<void> {
    await this.paymentService.event<SuccessMetadata>({
      body,
      signature,
      onSubscriptionSuccess: this.onSuccess.bind(this),
      onCancelSignature: this.onCancelSignature.bind(this),
      onError: this.onError.bind(this),
    });
  }

  private async onSuccess({
    metadata,
    payer,
    nextDueDate,
    subscriptionId,
    customerId,
  }: OnSubscriptionSuccessParams<SuccessMetadata>) {
    if (metadata.purpose === 'reactivation') {
      await this.completeEstablishmentReactivationService.complete({
        establishmentId: metadata.id,
        subscriptionId,
        nextDueDate,
      });
      return;
    }

    await this.establishmentPaymentCompletedService.activate({
      establishmentId: metadata.id,
      payerEmail: payer.email!,
      payerName: payer.name!,
      nextDueDate,
      subscriptionId,
      stripeCustomerId: customerId,
    });
  }

  private async onCancelSignature() {
    this.logger.warn('Subscription cancellation received from the gateway');
  }

  private onError() {
    this.logger.warn('Checkout failed or expired');
  }
}

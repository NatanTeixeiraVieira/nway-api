import { EstablishmentPaymentCompletedService } from '@/core/billing/application/services/establishment-payment-completed.service';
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
};

export class EstablishmentRegisterWebhookUseCase implements UseCase<
  Input,
  Output
> {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly establishmentPaymentCompletedService: EstablishmentPaymentCompletedService,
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
  }: OnSubscriptionSuccessParams<SuccessMetadata>) {
    await this.establishmentPaymentCompletedService.activate({
      establishmentId: metadata.id,
      payerEmail: payer.email!,
      payerName: payer.name!,
      nextDueDate,
      subscriptionId,
    });
  }

  private async onCancelSignature() {
    console.log('onCancelSignature');
  }

  private onError() {
    console.log('onError');
  }
}

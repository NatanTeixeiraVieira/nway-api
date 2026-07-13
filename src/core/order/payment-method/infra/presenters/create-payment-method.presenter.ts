import { PaymentMethodOutput } from '@/core/order/payment-method/application/outputs/payment-method.output';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentMethodPresenter {
  @ApiProperty({ description: 'Created status ID' })
  readonly id: string;

  constructor(output: PaymentMethodOutput) {
    this.id = output.id.value;
  }
}

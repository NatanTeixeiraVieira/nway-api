import { ActiveEstablishmentPaymentMethod } from '@/core/order/payment-method/application/queries/payment-method.query';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class ActivePaymentMethodPresenter {
  @ApiProperty({ description: 'Establishment payment method ID' })
  readonly id: string;

  @ApiProperty({ description: 'Payment method name' })
  readonly name: string;

  @ApiPropertyOptional({
    description:
      'Payment method default catalog code (null for custom establishment payment methods)',
    nullable: true,
  })
  readonly code: string | null;

  constructor(item: ActiveEstablishmentPaymentMethod) {
    this.id = item.id;
    this.name = item.name;
    this.code = item.code;
  }
}

export class FindActivePaymentMethodsForCustomerPresenter {
  @ApiProperty({ type: [ActivePaymentMethodPresenter] })
  readonly items: ActivePaymentMethodPresenter[];

  constructor(output: ActiveEstablishmentPaymentMethod[]) {
    this.items = output.map((item) => new ActivePaymentMethodPresenter(item));
  }
}

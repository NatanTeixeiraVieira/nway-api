import { FindPaymentMethodsPaginated } from '@/core/order/payment-method/application/queries/payment-method.query';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class PaymentMethodPresenter {
  @ApiProperty({ description: 'Payment method ID' })
  id: string;

  @ApiProperty({ description: 'Payment method name' })
  name: string;

  @ApiProperty({ description: 'Is payment method active' })
  active: boolean;

  constructor(output: FindPaymentMethodsPaginated['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.active = output.active;
  }
}

export class FindPaymentMethodsPaginatedPresenter extends PaginationPresenter<PaymentMethodPresenter> {
  constructor(output: FindPaymentMethodsPaginated) {
    super(output, PaymentMethodPresenter);
  }
}

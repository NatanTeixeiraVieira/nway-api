import { FindCustomPaymentMethodsByEstablishmentIdDefault } from '@/core/order/payment-method/application/queries/payment-method.query';
import { FindAllPaymentMethodsDefaultOutput } from '@/core/order/payment-method/application/usecases/find-payment-methods-default/find-payment-methods-default.usecase';
import { FindAllPresenter } from '@/shared/infra/presenters/find-all.presenter';
import { ApiProperty } from '@nestjs/swagger';

class PaymentMethodsDefaultPresenter {
  @ApiProperty({ description: 'Payment method default ID' })
  id: string;

  @ApiProperty({ description: 'Payment method default name' })
  name: string;

  @ApiProperty({ description: 'Payment method default code' })
  code: string;

  @ApiProperty({ description: 'Payment method default is active' })
  active?: boolean;

  @ApiProperty({ description: 'Establishment payment method ID' })
  establishmentPaymentMethodId: string | null;

  constructor(item: FindCustomPaymentMethodsByEstablishmentIdDefault) {
    this.id = item.id;
    this.name = item.name;
    this.code = item.code;
    this.active = item.active;
    this.establishmentPaymentMethodId = item.establishmentPaymentMethodId;
  }
}

export class FindAllPaymentMethodsDefaultPresenter extends FindAllPresenter<PaymentMethodsDefaultPresenter> {
  constructor(output: FindAllPaymentMethodsDefaultOutput) {
    const items: PaymentMethodsDefaultPresenter[] = output.items.map(
      (item) => new PaymentMethodsDefaultPresenter(item),
    );

    super(items, output.meta);
  }
}

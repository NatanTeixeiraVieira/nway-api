import { AuthContext } from '@/shared/infra/auth/decorators/auth-context.decorator';
import { FindActiveEstablishmentPaymentMethodsForCustomerUseCase } from '@/core/order/payment-method/application/usecases/find-active-for-customer/find-active-payment-methods-for-customer.usecase';
import { FindActivePaymentMethodsForCustomerDocResponse } from '@/core/order/payment-method/infra/decorators/find-active-payment-methods-for-customer-doc-response.decorator';
import { FindActivePaymentMethodsForCustomerPresenter } from '@/core/order/payment-method/infra/presenters/find-active-payment-methods-for-customer.presenter';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Get } from '@nestjs/common';

@AuthContext('customer')
@Controller('customer/payment-methods')
export class CustomerPaymentMethodController {
  constructor(
    private readonly findActiveEstablishmentPaymentMethodsForCustomerUseCase: FindActiveEstablishmentPaymentMethodsForCustomerUseCase,
  ) {}

  @FindActivePaymentMethodsForCustomerDocResponse()
  @Get()
  async findActive(): Promise<FindActivePaymentMethodsForCustomerPresenter> {
    const output =
      await this.findActiveEstablishmentPaymentMethodsForCustomerUseCase.execute();

    return new FindActivePaymentMethodsForCustomerPresenter(output);
  }
}

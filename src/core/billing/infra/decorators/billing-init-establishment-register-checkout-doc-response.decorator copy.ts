import { InitEstablishmentRegisterCheckoutPresenter } from '@/core/billing/infra/presenters/init-establishment-register-checkout.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function InitEstablishmentRegisterCheckoutDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It starts the establishment register checkout',
      },
      success: {
        status: 200,
        type: InitEstablishmentRegisterCheckoutPresenter,
      },
    }),
  );
}

import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function EstablishmentRegisterWebhookDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It receives the payment gateway events',
      },
      success: {
        status: 200,
        type: undefined,
      },
    }),
  );
}

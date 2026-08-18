import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function SetCartItemAnswersDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          "It replaces a cart item's custom field answers with the given set",
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 400,
          description: 'An answer is invalid for the field it targets',
        },
        {
          status: 404,
          description: 'Cart item not found',
        },
      ],
    }),
  );
}

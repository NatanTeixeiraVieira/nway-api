import { UnprocessableEntityException } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { FieldError } from './dto/error-response.dto';

type FlatValidationError = FieldError & { messages: string[] };

function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = '',
): FlatValidationError[] {
  return errors.flatMap((error) => {
    const field = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;

    const own: FlatValidationError[] = error.constraints
      ? [
          {
            field,
            codes: Object.keys(error.constraints),
            messages: Object.values(error.constraints),
            source: 'validation',
          },
        ]
      : [];

    const nested = error.children?.length
      ? flattenValidationErrors(error.children, field)
      : [];

    return [...own, ...nested];
  });
}

export function buildValidationExceptionFactory() {
  return (errors: ValidationError[]) => {
    const flatErrors = flattenValidationErrors(errors);

    const fields: FieldError[] = flatErrors.map(({ field, codes, source }) => ({
      field,
      codes,
      source,
    }));

    const message = [...new Set(flatErrors.flatMap((error) => error.messages))];

    return new UnprocessableEntityException({
      statusCode: 422,
      error: 'Unprocessable Entity',
      message,
      fields,
    });
  };
}

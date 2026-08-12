import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';
import { FieldError } from '../dto/error-response.dto';

@Catch(EntityValidationError)
export class EntityValidationErrorFilter implements ExceptionFilter {
  catch(exception: EntityValidationError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();

    const fields: FieldError[] = [];

    const message = [
      ...new Set(
        exception.error.reduce<string[]>((acc, error) => {
          if (typeof error === 'string') {
            acc.push(error);
            return acc;
          }

          Object.entries(error).forEach(([field, codes]) => {
            fields.push({ field, codes, source: 'domain' });
          });

          return acc.concat(...Object.values(error));
        }, []),
      ),
    ];

    response.status(HttpStatus.UNPROCESSABLE_ENTITY).send({
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      error: 'Unprocessable Entity',
      message,
      ...(fields.length > 0 && { fields }),
    });
  }
}

import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';

@Catch(EntityValidationError)
export class EntityValidationErrorFilter implements ExceptionFilter {
  catch(exception: EntityValidationError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    response.status(HttpStatus.UNPROCESSABLE_ENTITY).send({
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      error: 'Unprocessable Entity',
      message: [
        ...new Set(
          exception.error.reduce<string[]>((acc, error) => {
            if (typeof error === 'string') {
              acc.push(error);
              return acc;
            }

            return acc.concat(...Object.values(error));
          }, []),
        ),
      ],
    });
  }
}

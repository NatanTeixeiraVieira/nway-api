import { ServiceUnavailableError } from '@/shared/application/errors/service-unavailable-error';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';

@Catch(ServiceUnavailableError)
export class ServiceUnavailableErrorFilter implements ExceptionFilter {
  catch(exception: ServiceUnavailableError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();

    response.status(HttpStatus.SERVICE_UNAVAILABLE).send({
      statusCode: HttpStatus.SERVICE_UNAVAILABLE,
      error: 'Service Unavailable Error',
      message: exception.message,
    });
  }
}

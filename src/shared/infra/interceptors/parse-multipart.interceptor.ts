import { FileDto } from '@/shared/infra/dtos/file.dto';
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { extname } from 'node:path';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ParseMultipartInterceptor implements NestInterceptor {
  constructor() {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();

    const parts = request.parts();

    const result: Record<string, any> = {};

    for await (const part of parts) {
      if ('file' in part) {
        const buffer = await part.toBuffer();

        const extension = extname(part.filename);

        const file: FileDto = {
          buffer,
          filename: part.filename,
          extension,
        };

        if (result[part.fieldname]) {
          // If it already exists, transform it into an array.
          if (Array.isArray(result[part.fieldname])) {
            result[part.fieldname].push(file);
          } else {
            result[part.fieldname] = [result[part.fieldname], file];
          }
        } else {
          result[part.fieldname] = [file];
        }
      } else {
        try {
          result[part.fieldname] = JSON.parse(part.value as string);
        } catch {
          result[part.fieldname] = part.value;
        }
      }
    }

    request.body = result;

    return next.handle().pipe(map((data) => data));
  }
}

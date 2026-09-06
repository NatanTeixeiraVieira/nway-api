import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { FileDto } from '@/shared/infra/dtos/file.dto';
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
// Side-effect import: brings @fastify/multipart's `FastifyRequest.parts()`
// type augmentation into scope for entry points that don't go through
// main.ts (where the plugin is normally registered).
import '@fastify/multipart';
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
        // @fastify/multipart aborts the stream once a limit is hit and
        // surfaces it here. Without this the failure would reach the global
        // filter as an unknown error and be reported as a 500, when it is
        // squarely the caller's fault.
        let buffer: Buffer;

        try {
          buffer = await part.toBuffer();
        } catch (error) {
          throw this.toDomainError(error);
        }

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

  private toDomainError(error: unknown): Error {
    const code = (error as { code?: string })?.code;

    if (code === 'FST_REQ_FILE_TOO_LARGE') {
      return new BadRequestError(ErrorCodeApp.FILE_TOO_LARGE);
    }

    if (code === 'FST_FILES_LIMIT' || code === 'FST_PARTS_LIMIT') {
      return new BadRequestError(ErrorCodeApp.TOO_MANY_FILES);
    }

    return error instanceof Error ? error : new Error(String(error));
  }
}

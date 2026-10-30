import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { isUUID } from 'class-validator';
import { FastifyRequest } from 'fastify';

export const EDIT_SESSION_HEADER = 'x-edit-session-id';

/**
 * The per-tab edit session id the frontend sends on every lock call and on
 * every save of a lockable resource. Anything that isn't a UUID is treated
 * as absent, so the use case decides what a missing session means.
 */
export const EditSessionId = createParamDecorator(
  (_: unknown, context: ExecutionContext): string | undefined => {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const value = request.headers[EDIT_SESSION_HEADER];

    return typeof value === 'string' && isUUID(value) ? value : undefined;
  },
);

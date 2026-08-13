import { Providers } from '@/shared/application/constants/providers';
import { CookiesFastifyService } from '@/shared/infra/services/cookies/fastify/cookies-fastify.service';
import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  NestInterceptor,
  Scope,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';
import { Observable } from 'rxjs';

@Injectable({ scope: Scope.REQUEST })
export class HttpContextInterceptor implements NestInterceptor {
  constructor(
    @Inject(Providers.COOKIES_SERVICE)
    private readonly cookiesService: CookiesFastifyService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const response = context.switchToHttp().getResponse<FastifyReply>();
    this.cookiesService.initHttpSetCookie(response.setCookie.bind(response));
    this.cookiesService.initHttpClearCookie(
      response.clearCookie.bind(response),
    );

    return next.handle();
  }
}

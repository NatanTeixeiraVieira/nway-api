import { Providers } from '@/shared/application/constants/providers';
import { CookiesFastifyService } from '@/shared/infra/services/cookies/fastify/cookies-fastify.service';
import { Module } from '@nestjs/common';

@Module({
  imports: [],
  providers: [
    { provide: Providers.COOKIES_SERVICE, useClass: CookiesFastifyService },
  ],
  exports: [Providers.COOKIES_SERVICE],
})
export class CookiesModule {}

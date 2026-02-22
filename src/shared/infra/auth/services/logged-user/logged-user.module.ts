import { Providers } from '@/shared/application/constants/providers';
import { LoggedUserNestjsService } from '@/shared/infra/auth/services/logged-user/nestjs/logged-user-nestjs.service';
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  imports: [],
  providers: [
    {
      provide: Providers.LOGGED_USER_SERVICE,
      useClass: LoggedUserNestjsService,
    },
  ],
  exports: [Providers.LOGGED_USER_SERVICE],
})
export class LoggedUserModule {}

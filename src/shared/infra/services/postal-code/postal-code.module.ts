import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { HttpService } from '@/shared/application/services/http.service';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { PostalCodeAwesomeApiService } from '@/shared/infra/services/postal-code/awesomeapi/postal-code-awesomeapi.service';
import { Module } from '@nestjs/common';

@Module({
  imports: [HttpModule],
  providers: [
    {
      provide: Providers.POSTAL_CODE_SERVICE,
      useFactory: (
        httpService: HttpService,
        envConfigService: EnvConfigService,
      ) => {
        return new PostalCodeAwesomeApiService(httpService, envConfigService);
      },
      inject: [Providers.HTTP_SERVICE, Providers.ENV_CONFIG_SERVICE],
    },
  ],
  exports: [Providers.POSTAL_CODE_SERVICE],
})
export class PostalCodeModule {}

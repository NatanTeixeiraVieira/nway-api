import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { HttpService } from '@/shared/application/services/http.service';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { Module } from '@nestjs/common';
import { CnpjReceitawsService } from './receitaws/cnpj-receitaws.service';

@Module({
  imports: [HttpModule],
  providers: [
    {
      provide: Providers.CNPJ_SERVICE,
      useFactory: (
        httpService: HttpService,
        envConfigService: EnvConfigService,
      ) => {
        return new CnpjReceitawsService(httpService, envConfigService);
      },
      inject: [Providers.HTTP_SERVICE, Providers.ENV_CONFIG_SERVICE],
    },
  ],
  exports: [Providers.CNPJ_SERVICE],
})
export class CnpjServiceModule {}
